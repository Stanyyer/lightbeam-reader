/* ------------------------------------------------------------------ *
 *  MÓDULO 5: SUBRAYADOS PERSISTENTES Y SOPORTE MULTIBLOQUE ROBUSTO
 * ------------------------------------------------------------------ */

import { HIGHLIGHTS_KEY, MAX_SAVED_URLS } from './config.js';
import { collapseSpace, normalizedPageKey } from './dom-utils.js';

function createHighlightId() {
  return 'hl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/**
 * Envuelve de forma segura un Range incluso cuando cruza múltiples párrafos,
 * etiquetas inline (<em>, <strong>, <a>) o bloques distintos, sin lanzar InvalidStateError.
 */
export function wrapRangeWithMarks(range, hlId, contentRoot) {
  if (!range || range.collapsed || !contentRoot) return 0;

  const textNodes = [];
  const walker = document.createTreeWalker(contentRoot, NodeFilter.SHOW_TEXT, {
    acceptNode: function (node) {
      if (!node.nodeValue || !node.nodeValue.length) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (!p || p.closest('script, style, noscript, math')) return NodeFilter.FILTER_REJECT;
      try {
        if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
      } catch (_) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  let n;
  while ((n = walker.nextNode())) textNodes.push(n);
  if (!textNodes.length) return 0;

  let wrappedCount = 0;
  for (let i = 0; i < textNodes.length; i++) {
    const tn = textNodes[i];
    const startOffset = (tn === range.startContainer) ? range.startOffset : 0;
    const endOffset = (tn === range.endContainer) ? range.endOffset : tn.nodeValue.length;
    if (endOffset <= startOffset) continue;
    const sliceText = tn.nodeValue.slice(startOffset, endOffset);
    if (!/\S/.test(sliceText)) continue;

    // Si ya está dentro de un mark del mismo subrayado, saltar
    if (tn.parentElement && tn.parentElement.closest('mark.lf-hl[data-hl-id="' + hlId + '"]')) continue;

    let targetNode = tn;
    if (startOffset > 0) targetNode = targetNode.splitText(startOffset);
    if (endOffset - startOffset < targetNode.nodeValue.length) {
      targetNode.splitText(endOffset - startOffset);
    }

    const mark = document.createElement('mark');
    mark.className = 'lf-hl';
    mark.setAttribute('data-hl-id', hlId);
    if (targetNode.parentNode) {
      targetNode.parentNode.replaceChild(mark, targetNode);
      mark.appendChild(targetNode);
      wrappedCount += 1;
    }
  }
  return wrappedCount;
}

/**
 * Calcula un anclaje ligero (texto + prefijo + sufijo) para restaurar subrayados tras recargar.
 */
export function buildHighlightAnchor(contentRoot, text, hlId) {
  const full = contentRoot ? (contentRoot.textContent || '') : '';
  const marks = contentRoot ? contentRoot.querySelectorAll('mark.lf-hl[data-hl-id="' + hlId + '"]') : [];
  let prefix = '';
  let suffix = '';
  if (marks.length) {
    try {
      const beforeRange = document.createRange();
      beforeRange.setStart(contentRoot, 0);
      beforeRange.setEndBefore(marks[0]);
      prefix = collapseSpace(beforeRange.toString()).slice(-36);

      const afterRange = document.createRange();
      afterRange.setStartAfter(marks[marks.length - 1]);
      afterRange.setEnd(contentRoot, contentRoot.childNodes.length);
      suffix = collapseSpace(afterRange.toString()).slice(0, 36);
    } catch (_) { /* respaldo con búsqueda simple */ }
  } else if (full) {
    const idx = full.indexOf(text);
    if (idx !== -1) {
      prefix = collapseSpace(full.slice(Math.max(0, idx - 40), idx)).slice(-36);
      suffix = collapseSpace(full.slice(idx + text.length, idx + text.length + 40)).slice(0, 36);
    }
  }
  return {
    id: hlId || createHighlightId(),
    text: text,
    prefix: prefix,
    suffix: suffix,
    ts: Date.now()
  };
}

/**
 * Re-aplica en el DOM los subrayados guardados para la URL actual.
 */
export function restoreHighlightsInDOM(contentRoot, items) {
  if (!contentRoot || !Array.isArray(items) || !items.length) return;

  // Construimos índice plano de nodos de texto para mapear posiciones de cadena a (node, offset)
  function collectTextIndex() {
    const entries = [];
    let combined = '';
    const walker = document.createTreeWalker(contentRoot, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentElement;
        if (!p || p.closest('script, style, noscript, math')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || '';
      if (!val.length) continue;
      entries.push({ node: node, start: combined.length, end: combined.length + val.length });
      combined += val;
    }
    return { entries: entries, combined: combined };
  }

  function findRangeForOffset(entries, startIdx, endIdx) {
    let startNode = null;
    let startOff = 0;
    let endNode = null;
    let endOff = 0;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (!startNode && startIdx >= e.start && startIdx < e.end) {
        startNode = e.node;
        startOff = startIdx - e.start;
      }
      if (endIdx > e.start && endIdx <= e.end) {
        endNode = e.node;
        endOff = endIdx - e.start;
        break;
      }
    }
    if (!startNode || !endNode) return null;
    const range = document.createRange();
    range.setStart(startNode, startOff);
    range.setEnd(endNode, endOff);
    return range;
  }

  items.forEach(function (item) {
    if (!item || !item.text) return;
    const idxData = collectTextIndex();
    const needle = item.text;
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    let match = null;
    try {
      const re = new RegExp(escaped, 'g');
      const candidates = [];
      let m;
      while ((m = re.exec(idxData.combined)) !== null) {
        candidates.push({ index: m.index, length: m[0].length });
        if (candidates.length >= 12) break;
      }
      if (candidates.length === 1) {
        match = candidates[0];
      } else if (candidates.length > 1) {
        let bestScore = -1;
        candidates.forEach(function (cand) {
          const pre = collapseSpace(idxData.combined.slice(Math.max(0, cand.index - 48), cand.index));
          const suf = collapseSpace(idxData.combined.slice(cand.index + cand.length, cand.index + cand.length + 48));
          let score = 0;
          if (item.prefix && pre.endsWith(item.prefix.slice(-18))) score += 2;
          if (item.suffix && suf.startsWith(item.suffix.slice(0, 18))) score += 2;
          if (score > bestScore) { bestScore = score; match = cand; }
        });
      }
    } catch (_) { /* regex inválida */ }

    if (match) {
      const range = findRangeForOffset(idxData.entries, match.index, match.index + match.length);
      if (range) wrapRangeWithMarks(range, item.id, contentRoot);
    }
  });
}

export function unwrapHighlightMarks(contentRoot, hlId) {
  if (!contentRoot || !hlId) return;
  contentRoot.querySelectorAll('mark.lf-hl[data-hl-id="' + hlId + '"]').forEach(function (mark) {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
  });
}

export function loadPageHighlights(storage) {
  const map = storage.getValue(HIGHLIGHTS_KEY, {});
  if (!map || typeof map !== 'object') return [];
  const entry = map[normalizedPageKey()];
  if (!entry || !Array.isArray(entry.items)) return [];
  return entry.items.filter(function (it) { return it && typeof it.text === 'string' && it.text.trim(); });
}

export function savePageHighlights(storage, items, docTitle) {
  const key = normalizedPageKey();
  const map = storage.getValue(HIGHLIGHTS_KEY, {});
  const next = map && typeof map === 'object' ? Object.assign({}, map) : {};
  if (!items || !items.length) {
    delete next[key];
  } else {
    next[key] = {
      title: docTitle || '',
      ts: Date.now(),
      items: items.slice(0, 120)
    };
    const keys = Object.keys(next);
    if (keys.length > MAX_SAVED_URLS) {
      keys.sort(function (a, b) { return (next[a].ts || 0) - (next[b].ts || 0); });
      for (let i = 0; i < keys.length - MAX_SAVED_URLS; i++) delete next[keys[i]];
    }
  }
  storage.setValue(HIGHLIGHTS_KEY, next);
}

export function formatHighlightsMarkdown(docTitle, url, items) {
  const lines = ['# ' + (docTitle || 'Notas de lectura'), 'Fuente: ' + (url || ''), ''];
  (items || []).forEach(function (item) {
    const text = typeof item === 'string' ? item : item.text;
    if (text) lines.push('> ' + text, '');
  });
  return lines.join('\n').trim() + '\n';
}

export { createHighlightId };
