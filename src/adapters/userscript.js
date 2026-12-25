/* ------------------------------------------------------------------ *
 *  ADAPTADOR USERSCRIPT (Tampermonkey / Violentmonkey / Standalone)
 * ------------------------------------------------------------------ */

import { initLamparaLectora } from '../core/reader.js';

const userscriptStorage = {
  getValue: function (key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const value = GM_getValue(key, fallback);
        return value === undefined ? fallback : value;
      }
    } catch (_) { /* no disponible */ }
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (_) { return fallback; }
  },
  setValue: function (key, value) {
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, value);
        return;
      }
    } catch (_) { /* no disponible */ }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) { /* no disponible */ }
  }
};

function registerUserscriptMenu(ctrl) {
  if (typeof GM_registerMenuCommand !== 'function') return;
  try {
    const host = (location.hostname || '').replace(/^www\./, '') || 'este sitio';
    GM_registerMenuCommand('Activar / cerrar modo lectura (Alt+L)', function () { ctrl.toggleReader(true); });
    GM_registerMenuCommand('Adaptar iluminación a hora actual (Circadiano)', function () { ctrl.applyCircadianNow(); });
    GM_registerMenuCommand('Restringir / reactivar en ' + host, function () { ctrl.toggleCurrentHostBlock(false); });
    GM_registerMenuCommand('Mostrar / ocultar botón flotante', function () { ctrl.toggleLauncherPreference(); });
    GM_registerMenuCommand('Diagnóstico de la página', function () { ctrl.toggleDiagPanel(); });
  } catch (_) { /* no disponible */ }
}

const ctrl = initLamparaLectora({
  kind: 'userscript',
  storage: userscriptStorage,
  onReady: registerUserscriptMenu
});

try {
  window.__LAMPARA_LECTORA_CTRL__ = ctrl;
} catch (_) { /* nada */ }
