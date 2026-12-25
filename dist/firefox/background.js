/* ------------------------------------------------------------------ *
 *  BACKGROUND SCRIPT MANIFEST V3 (Chromium Service Worker + Firefox)
 * ------------------------------------------------------------------ */

const api = typeof browser !== 'undefined' && browser.runtime ? browser : chrome;

function isRestrictedUrl(url) {
  if (!url) return false;
  return /^(chrome|chrome-extension|edge|brave|about|moz-extension|view-source|devtools):/i.test(url)
    || /^https:\/\/(chromewebstore\.google\.com|chrome\.google\.com\/webstore|addons\.mozilla\.org)/i.test(url);
}

function flashBadge(tabId, text, color) {
  if (!api.action || !api.action.setBadgeText) return;
  try {
    api.action.setBadgeText({ tabId: tabId, text: text });
    if (color && api.action.setBadgeBackgroundColor) {
      api.action.setBadgeBackgroundColor({ tabId: tabId, color: color });
    }
    setTimeout(function () {
      try { api.action.setBadgeText({ tabId: tabId, text: '' }); } catch (_) { /* nada */ }
    }, 2200);
  } catch (_) { /* nada */ }
}

async function ensureInjectedAndSend(tabId, message, tabUrl) {
  if (!tabId) return { ok: false, error: 'Pestaña no disponible' };
  if (isRestrictedUrl(tabUrl)) {
    flashBadge(tabId, '!', '#c2410c');
    return { ok: false, error: 'Esta página del navegador no permite extensiones' };
  }
  try {
    return await api.tabs.sendMessage(tabId, message);
  } catch (_) {
    try {
      if (message && message.type === 'toggle-reader') {
        await api.scripting.executeScript({
          target: { tabId: tabId },
          func: function () { window.__LAMPARA_PENDING_OPEN__ = true; }
        });
      }
      await api.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      });
      if (message && message.type !== 'toggle-reader') {
        try {
          return await api.tabs.sendMessage(tabId, message);
        } catch (_) {
          return { ok: true, injected: true };
        }
      }
      return { ok: true, injected: true };
    } catch (err) {
      flashBadge(tabId, '!', '#c2410c');
      return { ok: false, error: 'No se pudo activar en esta página (' + String((err && err.message) || err) + ')' };
    }
  }
}

api.commands.onCommand.addListener(async function (command) {
  if (command !== 'toggle-reader') return;
  const tabs = await api.tabs.query({ active: true, currentWindow: true });
  const tab = tabs && tabs[0];
  if (!tab || !tab.id) return;
  await ensureInjectedAndSend(tab.id, { type: 'toggle-reader' }, tab.url);
});

api.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
  if (!msg || msg.target !== 'background') return;
  ensureInjectedAndSend(msg.tabId, msg.payload, msg.tabUrl).then(
    function (res) { sendResponse(res || { ok: true }); },
    function (err) { sendResponse({ ok: false, error: String((err && err.message) || err) }); }
  );
  return true;
});
