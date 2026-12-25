/* ------------------------------------------------------------------ *
 *  SERVICE WORKER MANIFEST V3 (Inyección bajo demanda con activeTab)
 * ------------------------------------------------------------------ */

async function ensureInjectedAndSend(tabId, message) {
  if (!tabId) return null;
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch (_) {
    // El content script aún no está inyectado en esta pestaña: inyectarlo bajo demanda
    if (message && message.type === 'toggle-reader') {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: function () { window.__LAMPARA_PENDING_OPEN__ = true; }
      });
    }
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content.js']
    });
    if (message && message.type !== 'toggle-reader') {
      return await chrome.tabs.sendMessage(tabId, message).catch(function () { return null; });
    }
    return { ok: true, injected: true };
  }
}

chrome.commands.onCommand.addListener(async function (command) {
  if (command !== 'toggle-reader') return;
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs && tabs[0];
  if (!tab || !tab.id) return;
  await ensureInjectedAndSend(tab.id, { type: 'toggle-reader' });
});

chrome.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
  if (!msg || msg.target !== 'background') return;
  ensureInjectedAndSend(msg.tabId, msg.payload).then(
    function (res) { sendResponse(res || { ok: true }); },
    function (err) { sendResponse({ ok: false, error: String(err && err.message || err) }); }
  );
  return true;
});
