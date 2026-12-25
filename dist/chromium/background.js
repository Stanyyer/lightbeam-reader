/* ------------------------------------------------------------------ *
 *  BACKGROUND SCRIPT MANIFEST V3 (Chromium Service Worker + Firefox)
 * ------------------------------------------------------------------ */

const api = typeof browser !== 'undefined' && browser.runtime ? browser : chrome;

async function ensureInjectedAndSend(tabId, message) {
  if (!tabId) return null;
  try {
    return await api.tabs.sendMessage(tabId, message);
  } catch (_) {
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
        return null;
      }
    }
    return { ok: true, injected: true };
  }
}

api.commands.onCommand.addListener(async function (command) {
  if (command !== 'toggle-reader') return;
  const tabs = await api.tabs.query({ active: true, currentWindow: true });
  const tab = tabs && tabs[0];
  if (!tab || !tab.id) return;
  await ensureInjectedAndSend(tab.id, { type: 'toggle-reader' });
});

api.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
  if (!msg || msg.target !== 'background') return;
  ensureInjectedAndSend(msg.tabId, msg.payload).then(
    function (res) { sendResponse(res || { ok: true }); },
    function (err) { sendResponse({ ok: false, error: String(err && err.message || err) }); }
  );
  return true;
});
