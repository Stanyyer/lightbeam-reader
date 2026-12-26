(function () {
  'use strict';

  const api = typeof browser !== 'undefined' && browser.runtime ? browser : chrome;
  const hostLabel = document.getElementById('host-label');
  const toggleBtn = document.getElementById('toggle-btn');
  const shortcutKbd = document.getElementById('shortcut-kbd');
  const shortcutBanner = document.getElementById('shortcut-banner');
  const shortcutHint = document.getElementById('shortcut-hint');
  const shortcutConfigBtn = document.getElementById('shortcut-config-btn');
  const blockBtn = document.getElementById('block-btn');
  const statusMsg = document.getElementById('status-msg');

  let activeTabId = null;
  let activeTabUrl = '';

  function setStatus(text) {
    statusMsg.textContent = text || '';
  }

  function isFirefoxBrowser() {
    return typeof browser !== 'undefined' && /Firefox/i.test(navigator.userAgent || '');
  }

  function getAllCommands() {
    return new Promise(function (resolve) {
      if (!api || !api.commands || typeof api.commands.getAll !== 'function') {
        resolve(null);
        return;
      }
      try {
        const res = api.commands.getAll(function (cmds) {
          resolve(Array.isArray(cmds) ? cmds : null);
        });
        if (res && typeof res.then === 'function') {
          res.then(function (cmds) { resolve(Array.isArray(cmds) ? cmds : null); }, function () { resolve(null); });
        }
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function syncShortcutUI() {
    const cmds = await getAllCommands();
    if (!cmds) return;
    const cmd = cmds.find(function (c) { return c && c.name === 'toggle-reader'; });
    if (cmd && cmd.shortcut) {
      shortcutKbd.textContent = cmd.shortcut;
      shortcutBanner.hidden = true;
    } else {
      shortcutKbd.textContent = 'Sin atajo';
      shortcutHint.textContent = 'El atajo Alt+L está sin asignar en tu navegador.';
      shortcutBanner.hidden = false;
    }
  }

  async function sendToTab(payload) {
    if (!activeTabId) return null;
    try {
      return await api.runtime.sendMessage({
        target: 'background',
        tabId: activeTabId,
        tabUrl: activeTabUrl,
        payload: payload
      });
    } catch (err) {
      return { ok: false, error: String((err && err.message) || err) };
    }
  }

  function updateUI(status) {
    if (!status) return;
    if (status.host) hostLabel.textContent = status.host;
    toggleBtn.querySelector('span').textContent = status.open ? 'Cerrar modo lectura' : 'Abrir modo lectura';
    blockBtn.textContent = status.blocked ? 'Reactivar en este sitio' : 'Restringir sitio';
  }

  (async function init() {
    syncShortcutUI();
    try {
      const tabs = await api.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) {
        setStatus('No hay pestaña activa disponible.');
        return;
      }
      activeTabId = tab.id;
      activeTabUrl = tab.url || '';
      try {
        const u = new URL(tab.url || '');
        if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'file:') {
          hostLabel.textContent = 'Página interna del navegador';
          toggleBtn.disabled = true;
          setStatus('El navegador no permite lectores en páginas internas.');
          return;
        }
        hostLabel.textContent = u.hostname.replace(/^www\./, '') || 'Archivo local';
      } catch (_) { /* nada */ }

      try {
        const res = await api.tabs.sendMessage(activeTabId, { type: 'get-status' });
        if (res && res.status) updateUI(res.status);
      } catch (_) { /* aún no inyectado */ }
    } catch (_) {
      setStatus('No se pudo consultar la pestaña.');
    }
  })();

  toggleBtn.addEventListener('click', function () {
    sendToTab({ type: 'toggle-reader' }).then(function (res) {
      if (res && res.ok) window.close();
      else setStatus(res && res.error ? res.error : 'No se pudo abrir en esta página.');
    });
  });

  shortcutConfigBtn.addEventListener('click', function () {
    if (isFirefoxBrowser()) {
      setStatus('Abre about:addons → ⚙ → Administrar atajos de extensiones.');
      return;
    }
    try {
      const res = api.tabs.create({ url: 'chrome://extensions/shortcuts' });
      if (res && typeof res.then === 'function') {
        res.then(function () { window.close(); }, function () {
          setStatus('Abre chrome://extensions/shortcuts en una nueva pestaña.');
        });
      } else {
        window.close();
      }
    } catch (_) {
      setStatus('Abre chrome://extensions/shortcuts en una nueva pestaña.');
    }
  });

  blockBtn.addEventListener('click', function () {
    sendToTab({ type: 'toggle-block-host' }).then(function (res) {
      if (res && res.status) {
        updateUI(res.status);
        setStatus(res.blocked ? 'Sitio restringido.' : 'Sitio reactivado.');
      }
    });
  });
})();
