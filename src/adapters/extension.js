/* ------------------------------------------------------------------ *
 *  ADAPTADOR EXTENSIÓN MANIFEST V3 (Chrome / Edge / Brave / Firefox)
 * ------------------------------------------------------------------ */

import { STORAGE_KEY, LEGACY_STORAGE_KEY, PROGRESS_KEY, HIGHLIGHTS_KEY } from '../core/config.js';
import { initLamparaLectora } from '../core/reader.js';

(function bootExtensionContent() {
  if (window.__LAMPARA_LECTORA_CTRL__ || window.__LAMPARA_LECTORA_BOOTING__) return;
  window.__LAMPARA_LECTORA_BOOTING__ = true;

  const memCache = Object.create(null);
  const api = typeof browser !== 'undefined' && browser.storage
    ? browser
    : (typeof chrome !== 'undefined' && chrome.storage ? chrome : null);

  function isSyncKey(key) {
    return key === STORAGE_KEY || key === LEGACY_STORAGE_KEY;
  }

  function storageGet(area, keys) {
    return new Promise(function (resolve) {
      if (!area || typeof area.get !== 'function') { resolve({}); return; }
      try {
        let settled = false;
        const finish = function (res) {
          if (settled) return;
          settled = true;
          resolve(res && typeof res === 'object' ? res : {});
        };
        const ret = area.get(keys, function (res) { finish(res); });
        if (ret && typeof ret.then === 'function') {
          ret.then(finish, function () { finish({}); });
        }
      } catch (_) {
        resolve({});
      }
    });
  }

  function storageSet(area, payload) {
    return new Promise(function (resolve) {
      if (!area || typeof area.set !== 'function') { resolve(false); return; }
      try {
        let settled = false;
        const finish = function (ok) {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        const ret = area.set(payload, function () {
          const err = api && api.runtime && api.runtime.lastError;
          finish(!err);
        });
        if (ret && typeof ret.then === 'function') {
          ret.then(function () { finish(true); }, function () { finish(false); });
        }
      } catch (_) {
        resolve(false);
      }
    });
  }

  const extStorage = {
    getValue: function (key, fallback) {
      if (Object.prototype.hasOwnProperty.call(memCache, key) && memCache[key] !== undefined) {
        return memCache[key];
      }
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) { return fallback; }
    },
    setValue: function (key, value) {
      memCache[key] = value;
      const writeLocal = function () {
        try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* nada */ }
      };
      if (api && api.storage) {
        const payload = {};
        payload[key] = value;
        const primary = isSyncKey(key) && api.storage.sync ? api.storage.sync : api.storage.local;
        storageSet(primary, payload).then(function (ok) {
          if (!ok && primary === api.storage.sync && api.storage.local) {
            // Respaldo a storage.local si sync supera cuota de 8 KB
            storageSet(api.storage.local, payload).then(function (okLocal) {
              if (!okLocal) writeLocal();
            });
          } else if (!ok) {
            writeLocal();
          }
        });
        return;
      }
      writeLocal();
    }
  };

  function dispatchMessage(ctrl, msg, sendResponse) {
    if (!msg || typeof msg !== 'object') { sendResponse({ ok: false }); return; }
    if (msg.type === 'toggle-reader') {
      ctrl.toggleReader(true);
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'get-status') {
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'apply-preset' && msg.preset) {
      ctrl.applyPreset(msg.preset);
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'apply-circadian') {
      ctrl.applyCircadianNow();
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'toggle-block-host') {
      const blocked = ctrl.toggleCurrentHostBlock(true);
      sendResponse({ ok: true, blocked: blocked, status: ctrl.getStatus() });
    } else if (msg.type === 'open-diag') {
      ctrl.toggleDiagPanel();
      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
  }

  // Registrar onMessage inmediatamente y encolar mensajes mientras termina hydrateStorage
  let readyCtrl = null;
  const pendingQueue = [];

  if (api && api.runtime && api.runtime.onMessage) {
    api.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
      if (!msg || typeof msg !== 'object') return;
      if (readyCtrl) {
        dispatchMessage(readyCtrl, msg, sendResponse);
        return false;
      }
      pendingQueue.push({ msg: msg, sendResponse: sendResponse });
      return true;
    });
  }

  function hydrateStorage() {
    if (!api || !api.storage) return Promise.resolve();
    const syncArea = api.storage.sync || api.storage.local;
    const localArea = api.storage.local;
    return Promise.all([
      storageGet(syncArea, [STORAGE_KEY, LEGACY_STORAGE_KEY]),
      storageGet(localArea, [STORAGE_KEY, LEGACY_STORAGE_KEY, PROGRESS_KEY, HIGHLIGHTS_KEY])
    ]).then(function (results) {
      const syncRes = results[0] || {};
      const localRes = results[1] || {};
      if (syncRes[STORAGE_KEY] !== undefined) memCache[STORAGE_KEY] = syncRes[STORAGE_KEY];
      else if (localRes[STORAGE_KEY] !== undefined) memCache[STORAGE_KEY] = localRes[STORAGE_KEY];
      if (syncRes[LEGACY_STORAGE_KEY] !== undefined) memCache[LEGACY_STORAGE_KEY] = syncRes[LEGACY_STORAGE_KEY];
      else if (localRes[LEGACY_STORAGE_KEY] !== undefined) memCache[LEGACY_STORAGE_KEY] = localRes[LEGACY_STORAGE_KEY];
      if (localRes[PROGRESS_KEY] !== undefined) memCache[PROGRESS_KEY] = localRes[PROGRESS_KEY];
      if (localRes[HIGHLIGHTS_KEY] !== undefined) memCache[HIGHLIGHTS_KEY] = localRes[HIGHLIGHTS_KEY];
    });
  }

  hydrateStorage().then(function () {
    const ctrl = initLamparaLectora({
      kind: 'extension-mv3',
      disableGlobalShortcut: false,
      storage: extStorage
    });
    readyCtrl = ctrl;
    window.__LAMPARA_LECTORA_CTRL__ = ctrl;
    window.__LAMPARA_LECTORA_BOOTING__ = false;

    while (pendingQueue.length) {
      const item = pendingQueue.shift();
      try { dispatchMessage(ctrl, item.msg, item.sendResponse); } catch (_) { /* nada */ }
    }

    // Procesar acción pendiente si se inyectó bajo demanda desde background.js
    if (window.__LAMPARA_PENDING_OPEN__) {
      window.__LAMPARA_PENDING_OPEN__ = false;
      ctrl.toggleReader(true);
    }
  });
})();
