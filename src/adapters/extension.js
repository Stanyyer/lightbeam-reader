/* ------------------------------------------------------------------ *
 *  ADAPTADOR EXTENSIÓN MANIFEST V3 (Chrome / Edge / Brave / Firefox)
 * ------------------------------------------------------------------ */

import { STORAGE_KEY, LEGACY_STORAGE_KEY, PROGRESS_KEY, HIGHLIGHTS_KEY } from '../core/config.js';
import { initLamparaLectora } from '../core/reader.js';

(function bootExtensionContent() {
  if (window.__LAMPARA_LECTORA_CTRL__) return;

  const memCache = Object.create(null);
  const api = typeof chrome !== 'undefined' && chrome.storage ? chrome : (typeof browser !== 'undefined' ? browser : null);

  function isSyncKey(key) {
    return key === STORAGE_KEY || key === LEGACY_STORAGE_KEY;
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
      if (api && api.storage) {
        const area = isSyncKey(key) && api.storage.sync ? api.storage.sync : api.storage.local;
        try {
          const payload = {};
          payload[key] = value;
          area.set(payload);
          return;
        } catch (_) { /* respaldo local */ }
      }
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* nada */ }
    }
  };

  function hydrateStorage(done) {
    if (!api || !api.storage) { done(); return; }
    let pending = 2;
    function step() {
      pending -= 1;
      if (pending <= 0) done();
    }
    try {
      const syncArea = api.storage.sync || api.storage.local;
      syncArea.get([STORAGE_KEY, LEGACY_STORAGE_KEY], function (res) {
        if (res && typeof res === 'object') {
          if (res[STORAGE_KEY] !== undefined) memCache[STORAGE_KEY] = res[STORAGE_KEY];
          if (res[LEGACY_STORAGE_KEY] !== undefined) memCache[LEGACY_STORAGE_KEY] = res[LEGACY_STORAGE_KEY];
        }
        step();
      });
    } catch (_) { step(); }

    try {
      api.storage.local.get([PROGRESS_KEY, HIGHLIGHTS_KEY], function (res) {
        if (res && typeof res === 'object') {
          if (res[PROGRESS_KEY] !== undefined) memCache[PROGRESS_KEY] = res[PROGRESS_KEY];
          if (res[HIGHLIGHTS_KEY] !== undefined) memCache[HIGHLIGHTS_KEY] = res[HIGHLIGHTS_KEY];
        }
        step();
      });
    } catch (_) { step(); }
  }

  hydrateStorage(function () {
    const ctrl = initLamparaLectora({
      kind: 'extension-mv3',
      disableGlobalShortcut: true,
      storage: extStorage
    });
    window.__LAMPARA_LECTORA_CTRL__ = ctrl;

    if (api && api.runtime && api.runtime.onMessage) {
      api.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
        if (!msg || typeof msg !== 'object') return;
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
        }
      });
    }

    // Procesar acción pendiente si se inyectó bajo demanda desde background.js
    if (window.__LAMPARA_PENDING_OPEN__) {
      window.__LAMPARA_PENDING_OPEN__ = false;
      ctrl.toggleReader(true);
    }
  });
})();
