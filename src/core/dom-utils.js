/* ------------------------------------------------------------------ *
 *  MÓDULO 3: UTILIDADES DOM, TRUSTED TYPES, PORTAPAPELES Y DETECCIÓN RTL
 * ------------------------------------------------------------------ */

let ttPolicy = null;

export function getTrustedPolicy() {
  if (ttPolicy !== null) return ttPolicy;
  try {
    if (typeof window !== 'undefined' && window.trustedTypes && typeof window.trustedTypes.createPolicy === 'function') {
      ttPolicy = window.trustedTypes.createPolicy('lampara-lectora-ui', {
        createHTML: function (s) { return s; }
      });
      return ttPolicy;
    }
  } catch (_) { /* bloqueada por política */ }
  ttPolicy = false;
  return ttPolicy;
}

export function setSafeHTML(target, html) {
  const policy = getTrustedPolicy();
  if (policy) {
    target.innerHTML = policy.createHTML(html);
    return;
  }
  try {
    target.innerHTML = html;
  } catch (_) {
    const range = document.createRange();
    range.selectNode(document.documentElement);
    const frag = range.createContextualFragment(html);
    target.textContent = '';
    target.appendChild(frag);
  }
}

export function collapseSpace(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

export function normalizeForMatch(text) {
  return collapseSpace(text).toLowerCase().replace(/[\s"'“”‘’.,:;!?¡¿—–\-·•]+/g, '');
}

export function normalizedPageKey() {
  try {
    const u = new URL(location.href);
    return u.origin + u.pathname + u.search;
  } catch (_) {
    return String(location.href || '').split('#')[0];
  }
}

export function copyTextToClipboard(text, cb) {
  function fallback() {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      (document.body || document.documentElement).appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }, function () { cb(fallback()); });
      return;
    }
  } catch (_) { /* respaldo */ }
  cb(fallback());
}

export function getShadowSelection(r) {
  if (!r) return null;
  try {
    if (r.shadow && typeof r.shadow.getSelection === 'function') {
      const s = r.shadow.getSelection();
      if (s && s.rangeCount > 0 && !s.isCollapsed) return s;
    }
  } catch (_) { /* nada */ }
  const wSel = window.getSelection();
  if (wSel && wSel.rangeCount > 0 && !wSel.isCollapsed) return wSel;
  return null;
}

const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LTR_CHAR_RE = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/g;

/**
 * Detecta la dirección de lectura ('rtl' o 'ltr') a partir de atributos dir explícitos
 * o de la proporción de caracteres árabes/hebreos/persas en el contenido extraído.
 */
export function detectTextDirectionFromText(text, explicitDir) {
  const dirAttr = String(explicitDir || '').trim().toLowerCase();
  if (dirAttr === 'rtl') return 'rtl';
  if (dirAttr === 'ltr') {
    // Aun con dir="ltr" en html, si el texto extraído es mayoritariamente árabe/hebreo, respetar RTL
    const sample = String(text || '').slice(0, 4000);
    const rtlCount = (sample.match(RTL_CHAR_RE) || []).length;
    const ltrCount = (sample.match(LTR_CHAR_RE) || []).length;
    if (rtlCount >= 16 && rtlCount > ltrCount * 0.65) return 'rtl';
    return 'ltr';
  }
  const sample = String(text || '').slice(0, 4000);
  const rtlCount = (sample.match(RTL_CHAR_RE) || []).length;
  const ltrCount = (sample.match(LTR_CHAR_RE) || []).length;
  if (rtlCount >= 12 && rtlCount >= (rtlCount + ltrCount) * 0.30) return 'rtl';
  return 'ltr';
}

export function detectDocumentDirection(sourceEl, contentEl, title) {
  let explicit = '';
  try {
    if (sourceEl && sourceEl.nodeType === 1) {
      explicit = sourceEl.getAttribute('dir') || '';
      if (!explicit && typeof window.getComputedStyle === 'function') {
        const cs = window.getComputedStyle(sourceEl);
        if (cs && cs.direction === 'rtl') explicit = 'rtl';
      }
    }
    if (!explicit && document.documentElement) {
      explicit = document.documentElement.getAttribute('dir') || '';
    }
  } catch (_) { /* nada */ }
  const text = (title || '') + ' ' + (contentEl ? (contentEl.textContent || '') : '');
  return detectTextDirectionFromText(text, explicit);
}
