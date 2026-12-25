(function () {
  'use strict';

  const hostLabel = document.getElementById('host-label');
  const toggleBtn = document.getElementById('toggle-btn');
  const circadianBtn = document.getElementById('circadian-btn');
  const blockBtn = document.getElementById('block-btn');
  const diagBtn = document.getElementById('diag-btn');
  const statusMsg = document.getElementById('status-msg');

  let activeTabId = null;

  function setStatus(text) {
    statusMsg.textContent = text || '';
  }

  function sendToTab(payload) {
    if (!activeTabId) return Promise.resolve(null);
    return chrome.runtime.sendMessage({
      target: 'background',
      tabId: activeTabId,
      payload: payload
    });
  }

  function updateUI(status) {
    if (!status) return;
    if (status.host) hostLabel.textContent = status.host;
    toggleBtn.querySelector('span').textContent = status.open ? 'Cerrar modo lectura' : 'Abrir modo lectura';
    blockBtn.textContent = status.blocked ? 'Reactivar en este sitio' : 'Restringir este sitio';
  }

  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const tab = tabs && tabs[0];
    if (!tab || !tab.id) {
      setStatus('No hay pestaña activa disponible.');
      return;
    }
    activeTabId = tab.id;
    try {
      const u = new URL(tab.url || '');
      if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'file:') {
        hostLabel.textContent = 'Página interna del navegador';
        toggleBtn.disabled = true;
        setStatus('Chrome no permite lectores en páginas internas.');
        return;
      }
      hostLabel.textContent = u.hostname.replace(/^www\./, '') || 'Archivo local';
    } catch (_) { /* nada */ }

    chrome.tabs.sendMessage(activeTabId, { type: 'get-status' }, function (res) {
      if (chrome.runtime.lastError) return;
      if (res && res.status) updateUI(res.status);
    });
  });

  toggleBtn.addEventListener('click', function () {
    sendToTab({ type: 'toggle-reader' }).then(function (res) {
      if (res && res.ok) window.close();
      else setStatus(res && res.error ? res.error : 'No se pudo abrir en esta página.');
    });
  });

  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const preset = btn.getAttribute('data-preset');
      sendToTab({ type: 'apply-preset', preset: preset }).then(function (res) {
        if (res && res.ok) setStatus('Ambiente aplicado.');
      });
    });
  });

  circadianBtn.addEventListener('click', function () {
    sendToTab({ type: 'apply-circadian' }).then(function (res) {
      if (res && res.ok) setStatus('Iluminación adaptada a la hora local.');
    });
  });

  blockBtn.addEventListener('click', function () {
    sendToTab({ type: 'toggle-block-host' }).then(function (res) {
      if (res && res.status) {
        updateUI(res.status);
        setStatus(res.blocked ? 'Sitio restringido.' : 'Sitio reactivado.');
      }
    });
  });

  diagBtn.addEventListener('click', function () {
    sendToTab({ type: 'open-diag' }).then(function () { window.close(); });
  });
})();
