/* ------------------------------------------------------------------ *
 *  MÓDULO 4: EXTRACCIÓN DE CONTENIDO (Shadow DOM, MathML, Tailwind)
 * ------------------------------------------------------------------ */

import { clamp } from './config.js';
import { collapseSpace, normalizeForMatch, detectDocumentDirection } from './dom-utils.js';

const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';

const CLUTTER_TAGS = new Set([
  'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'FORM', 'FIELDSET', 'LEGEND',
  'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'OPTION', 'OPTGROUP',
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'FRAME', 'FRAMESET',
  'CANVAS', 'SVG', 'VIDEO', 'AUDIO', 'OBJECT', 'EMBED', 'DIALOG', 'MAP', 'AREA'
]);

const CLUTTER_ROLES = new Set([
  'navigation', 'banner', 'contentinfo', 'complementary', 'search',
  'dialog', 'alertdialog', 'menu', 'menubar', 'toolbar', 'tablist'
]);

// Nota: NO incluimos "tag" ni "category" porque WordPress los añade en <article class="tag-... category-...">.
const CLUTTER_RE = /(?:^|[\s_-])(?:ads?|adsbygoogle|advert(?:isement|ising)?|adslot|adunit|sponsor(?:ed)?|promo(?:ted|tion)?|newsletter|subscribe|signup|share|sharing|social|comments?|commentlist|respond|related|recommended|recirc|breadcrumbs?|pagination|pager|cookie|consent|popup|modal|paywall|sidebar|widget|menu|navbar|site-?header|site-?footer|skip-?link|screen-?reader-?text|sr-only|visually-hidden|toc|table-of-contents)(?:$|[\s_-])/i;

// Clases utilitarias de ocultamiento comunes en Tailwind / Bootstrap / frameworks modernos
const UTILITY_HIDDEN_CLASSES = new Set(['hidden', 'invisible', 'opacity-0', 'sr-only', 'd-none', 'u-hidden', 'visually-hidden']);

const BLOCKISH_TAGS = new Set([
  'P', 'DIV', 'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'HEADER', 'FOOTER',
  'BLOCKQUOTE', 'PRE', 'UL', 'OL', 'LI', 'DL', 'FIGURE', 'TABLE', 'IMG'
]);

const ALLOWED_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'BLOCKQUOTE', 'UL', 'OL', 'LI',
  'PRE', 'CODE', 'EM', 'STRONG', 'B', 'I', 'U', 'S', 'DEL', 'INS', 'MARK',
  'SMALL', 'SUP', 'SUB', 'BR', 'HR', 'FIGURE', 'FIGCAPTION', 'IMG', 'A',
  'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'CAPTION',
  'DL', 'DT', 'DD', 'ABBR', 'CITE', 'Q', 'TIME', 'KBD', 'SAMP', 'VAR'
]);

const MATHML_TAGS = new Set([
  'MATH', 'MROW', 'MI', 'MO', 'MN', 'MS', 'MTEXT', 'MSPACE',
  'MFRAC', 'MSQRT', 'MROOT', 'MSUP', 'MSUB', 'MSUBSUP',
  'MUNDER', 'MOVER', 'MUNDEROVER', 'MTABLE', 'MTR', 'MTD',
  'MFENCED', 'MPADDED', 'MSTYLE', 'MENCLOSE', 'MERROR', 'MPHANTOM', 'SEMANTICS'
]);

function elementSignature(el) {
  return (typeof el.className === 'string' ? el.className : '') + ' ' + (el.id || '');
}

function hasUtilityHiddenClass(el) {
  if (!el || !el.classList || !el.classList.length) return false;
  for (let i = 0; i < el.classList.length; i++) {
    if (UTILITY_HIDDEN_CLASSES.has(el.classList[i])) return true;
  }
  return false;
}

function isPrimaryLandmark(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName.toUpperCase();
  return tag === 'ARTICLE' || tag === 'MAIN' || (el.getAttribute('role') || '').toLowerCase() === 'main';
}

function isClutterElement(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName.toUpperCase();
  if (tag === 'ANNOTATION' || tag === 'ANNOTATION-XML') return true;
  if (MATHML_TAGS.has(tag)) return false;
  // Evitar duplicación visual de KaTeX cuando existe MathML limpio al lado
  if (el.classList && (el.classList.contains('katex-html') || el.classList.contains('MJX_Assistive_MathML'))) {
    if (el.classList.contains('katex-html') && el.parentElement && el.parentElement.querySelector('math')) {
      return true;
    }
  }
  if (CLUTTER_TAGS.has(tag)) return true;
  if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') {
    // Excepción: KaTeX a veces marca .katex-mathml o contenedores con aria-hidden en hermanos, pero el <math> sí es útil
    if (el.querySelector && el.querySelector('math')) return false;
    return true;
  }
  const role = (el.getAttribute('role') || '').toLowerCase();
  if (CLUTTER_ROLES.has(role)) return true;
  if (el.hasAttribute('data-ad') || el.hasAttribute('data-ad-slot') || el.hasAttribute('data-advertisement')) return true;
  if (!isPrimaryLandmark(el) && (CLUTTER_RE.test(elementSignature(el)) || hasUtilityHiddenClass(el))) return true;
  return false;
}

function styleSaysHidden(el) {
  if (!el || el.nodeType !== 1 || !el.isConnected) return false;
  // No descartar nodos MathML ocultos visualmente por KaTeX (.katex-mathml usa clip/1px)
  if (el.classList && el.classList.contains('katex-mathml')) return false;
  if (MATHML_TAGS.has(el.tagName.toUpperCase())) return false;
  try {
    const cs = window.getComputedStyle(el);
    if (!cs) return false;
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return true;
    if (parseFloat(cs.opacity) === 0) return true;
  } catch (_) { /* nada */ }
  return false;
}

function isHiddenInPage(el) {
  if (!el) return true;
  if (el.classList && el.classList.contains('katex-mathml')) return false;
  if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return true;
  if (hasUtilityHiddenClass(el)) return true;
  const inline = (el.getAttribute('style') || '').toLowerCase();
  if (/(?:display\s*:\s*none|visibility\s*:\s*hidden)/.test(inline)) return true;
  return styleSaysHidden(el);
}

function isInsideClutter(el) {
  let node = el;
  while (node && node.nodeType === 1 && node !== document.body && node !== document.documentElement) {
    if (isClutterElement(node)) return true;
    node = node.parentElement;
  }
  return false;
}

/**
 * Devuelve los nodos hijos efectivos de un elemento, aplanando Shadow DOM abierto
 * (Web Components) cuando existe contenido dentro del shadowRoot.
 */
function getEffectiveChildren(el) {
  const out = [];
  if (el && el.nodeType === 1 && el.shadowRoot && el.id !== 'lampara-lectora-host' && el.id !== 'lampara-lectora-launcher') {
    for (let sc = el.shadowRoot.firstChild; sc; sc = sc.nextSibling) {
      out.push(sc);
    }
  }
  if (el) {
    for (let c = el.firstChild; c; c = c.nextSibling) {
      out.push(c);
    }
  }
  return out;
}

function analyzeElement(root) {
  const stats = { weighted: 0, rawUnits: 0, totalText: 0, linkText: 0, blocks: 0, images: 0, linkBlocks: 0 };

  function walk(node, insideUnit) {
    if (!node) return;
    if (node.nodeType === 3) {
      stats.totalText += collapseSpace(node.nodeValue).length;
      return;
    }
    if (node.nodeType !== 1) return;
    if (node !== root) {
      if (isClutterElement(node)) return;
      const nodeTag = node.tagName.toUpperCase();
      if (BLOCKISH_TAGS.has(nodeTag) && isHiddenInPage(node)) return;
      const inlineStyle = (node.getAttribute('style') || '').toLowerCase();
      if (/(?:display\s*:\s*none|visibility\s*:\s*hidden)/.test(inlineStyle)) return;
    }

    const tag = node.tagName.toUpperCase();
    if (node !== root && tag === 'A') {
      stats.linkText += collapseSpace(node.textContent || '').length;
      stats.linkBlocks += 1;
    }
    if (tag === 'IMG') {
      stats.images += 1;
      stats.weighted += 170;
      return;
    }
    if (tag === 'MATH') {
      stats.weighted += 90;
      stats.blocks += 1;
      return;
    }
    if (tag === 'BR') return;

    let isUnit = false;
    let weight = 0;
    if (!insideUnit) {
      if (tag === 'P') { isUnit = true; weight = 1.0; }
      else if (tag === 'H1') { isUnit = true; weight = 0.16; }
      else if (tag === 'H2') { isUnit = true; weight = 0.48; }
      else if (tag === 'H3') { isUnit = true; weight = 0.62; }
      else if (tag === 'H4') { isUnit = true; weight = 0.52; }
      else if (tag === 'BLOCKQUOTE') { isUnit = true; weight = 0.82; }
      else if (tag === 'PRE') { isUnit = true; weight = 0.34; }
      else if (tag === 'LI') { isUnit = true; weight = 0.5; }
    }

    if (isUnit) {
      const len = collapseSpace(node.textContent || '').length;
      if (len > 0) {
        stats.blocks += 1;
        stats.rawUnits += len;
        stats.weighted += Math.max(12, len) * weight;
      }
    }

    if ((tag === 'P' || tag === 'PRE' || tag === 'UL' || tag === 'OL' || tag === 'BLOCKQUOTE' || tag === 'FIGURE' || tag === 'TABLE') &&
      node.children.length === 0 && !node.shadowRoot && node.firstChild && node.firstChild.nodeType === 3) {
      if (!isUnit) stats.totalText += collapseSpace(node.textContent || '').length;
      return;
    }

    const children = getEffectiveChildren(node);
    for (let i = 0; i < children.length; i++) walk(children[i], insideUnit || isUnit);
  }

  walk(root, false);
  return stats;
}

function scoreCandidate(el, stats) {
  if (!stats || stats.totalText <= 0) return -1;
  if (stats.rawUnits < 24 && stats.images === 0) return -1;
  if (stats.weighted <= 0) return -1;
  if (stats.weighted < Math.min(stats.totalText * 0.3, 160) && stats.images === 0) return -1;

  const tag = el.tagName.toUpperCase();
  const role = (el.getAttribute('role') || '').toLowerCase();
  let bonus = 1;
  if (tag === 'ARTICLE') bonus = 1.18;
  else if (tag === 'MAIN' || role === 'main') bonus = 1.1;
  else if (tag === 'SECTION') bonus = 1.02;

  const purity = clamp(stats.weighted / Math.max(stats.totalText, 1), 0, 1.15);
  const linkDensity = clamp(stats.linkText / Math.max(stats.totalText, 1), 0, 1);
  const linkPenalty = 1 - Math.min(0.78, linkDensity * 1.55);
  const tinyPenalty = stats.rawUnits < 90 ? 0.6 : 1;

  return stats.weighted * (0.34 + 0.66 * Math.min(1, purity)) * linkPenalty * bonus * tinyPenalty;
}

function queryAllDeep(root, selector, maxDepth) {
  const results = [];
  const limit = maxDepth || 4;
  function scan(node, depth) {
    if (!node || depth > limit) return;
    try {
      const matched = node.querySelectorAll(selector);
      for (let i = 0; i < matched.length; i++) results.push(matched[i]);
    } catch (_) { /* nada */ }
    if (depth < limit) {
      const all = node.querySelectorAll ? node.querySelectorAll('*') : [];
      for (let i = 0; i < all.length; i++) {
        const el = all[i];
        if (el.shadowRoot && el.id !== 'lampara-lectora-host' && el.id !== 'lampara-lectora-launcher') {
          scan(el.shadowRoot, depth + 1);
        }
      }
    }
  }
  scan(root, 0);
  return results;
}

function findBestContainer() {
  const special = queryAllDeep(document, 'article, main, [role="main"]', 3);
  const skipAncestors = 'nav, header, footer, aside, form, [role="navigation"], [role="contentinfo"], [role="complementary"]';
  const statsCache = new Map();

  function getStats(el) {
    if (!statsCache.has(el)) statsCache.set(el, analyzeElement(el));
    return statsCache.get(el);
  }

  function isUsable(el) {
    if ((el.textContent || '').length < 60 && !el.shadowRoot) return false;
    if (!isPrimaryLandmark(el) && !el.querySelector('p, h1, h2, h3, h4, blockquote, li, pre, img, math')) return false;
    if (el.closest(skipAncestors)) return false;
    if (isInsideClutter(el) || isHiddenInPage(el)) return false;
    return true;
  }

  function evaluate(list) {
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < list.length; i++) {
      const el = list[i];
      if (!isUsable(el)) continue;
      const stats = getStats(el);
      const score = scoreCandidate(el, stats);
      if (score > bestScore) {
        best = { el: el, stats: stats, score: score };
        bestScore = score;
      }
    }
    return best;
  }

  const specialBest = evaluate(special);
  if (specialBest && specialBest.stats.rawUnits >= 90 && specialBest.score > 120) return specialBest.el;

  const general = queryAllDeep(document, 'article, main, [role="main"], section, div, td', 2);
  const best = evaluate(general);

  if (specialBest && (!best || (specialBest.score >= best.score * 0.5 && specialBest.score > 90))) return specialBest.el;
  if (best && best.score > 20) return best.el;
  if (specialBest) return specialBest.el;
  return document.body || document.documentElement;
}

function headingIsUsable(heading, root) {
  if (!heading || isHiddenInPage(heading)) return false;
  let ancestor = heading.parentElement;
  while (ancestor && ancestor !== root && ancestor !== document.body && ancestor !== document.documentElement) {
    if (ancestor.matches('nav, aside, footer, form, [role="navigation"], [role="contentinfo"], [role="complementary"]')) return false;
    const articleHeader = ancestor.tagName === 'HEADER' && !!ancestor.closest('article, main, [role="main"]') && !CLUTTER_RE.test(elementSignature(ancestor));
    if (isClutterElement(ancestor) && !articleHeader) return false;
    ancestor = ancestor.parentElement;
  }
  return true;
}

function extractTitle(bestEl) {
  const og = document.querySelector('meta[property="og:title"]');
  if (og) {
    const content = collapseSpace(og.getAttribute('content') || '');
    if (content) return content;
  }
  if (bestEl) {
    const headings = bestEl.querySelectorAll('h1, h2');
    for (let i = 0; i < headings.length; i++) {
      if (!headingIsUsable(headings[i], bestEl)) continue;
      const text = collapseSpace(headings[i].textContent || '');
      if (text) return text;
    }
  }
  const h1s = document.querySelectorAll('h1');
  for (let i = 0; i < h1s.length; i++) {
    if (!headingIsUsable(h1s[i], null)) continue;
    const text = collapseSpace(h1s[i].textContent || '');
    if (text) return text;
  }
  return collapseSpace(document.title) || 'Documento sin título';
}

function sanitizeImageSource(img) {
  let src = img.currentSrc || img.src || img.getAttribute('src') || '';
  if (!src) src = img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('data-original') || '';
  if (!src) return '';
  try {
    const url = new URL(src, document.baseURI);
    if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'data:') {
      if (url.protocol === 'data:' && !/^data:image\//i.test(url.href)) return '';
      return url.href;
    }
  } catch (_) { /* inválida */ }
  return '';
}

function sanitizeLink(href) {
  if (!href) return '';
  const raw = href.trim();
  if (raw.startsWith('#')) return raw;
  try {
    const url = new URL(raw, document.baseURI);
    if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:' || url.protocol === 'tel:') return url.href;
  } catch (_) { /* inválida */ }
  return '';
}

function copySafeAttributes(src, dst) {
  if (src.hasAttribute('title')) dst.setAttribute('title', src.getAttribute('title'));
  if (src.hasAttribute('lang')) dst.setAttribute('lang', src.getAttribute('lang'));
  if (src.hasAttribute('dir')) dst.setAttribute('dir', src.getAttribute('dir'));
  if (src.tagName === 'TIME' && src.hasAttribute('datetime')) dst.setAttribute('datetime', src.getAttribute('datetime'));
}

function cloneMathML(node) {
  if (node.nodeType === 3) return document.createTextNode(node.nodeValue);
  if (node.nodeType !== 1) return null;
  const tag = node.tagName.toUpperCase();
  if (tag === 'ANNOTATION' || tag === 'ANNOTATION-XML') return null;
  if (!MATHML_TAGS.has(tag)) {
    const frag = document.createDocumentFragment();
    for (let c = node.firstChild; c; c = c.nextSibling) {
      const child = cloneMathML(c);
      if (child) frag.appendChild(child);
    }
    return frag;
  }
  const el = document.createElementNS(MATHML_NS, tag.toLowerCase());
  ['display', 'mathvariant', 'stretchy', 'fence', 'separator', 'linethickness', 'columnalign'].forEach(function (attr) {
    if (node.hasAttribute(attr)) el.setAttribute(attr, node.getAttribute(attr));
  });
  for (let c = node.firstChild; c; c = c.nextSibling) {
    const child = cloneMathML(c);
    if (child) el.appendChild(child);
  }
  return el;
}

function cloneSanitized(node, opts) {
  const checkComputed = !!(opts && opts.checkComputed);

  function clone(current) {
    if (current.nodeType === 3) return document.createTextNode(current.nodeValue);
    if (current.nodeType !== 1) return null;
    const tag = current.tagName.toUpperCase();

    if (tag === 'MATH') return cloneMathML(current);
    if (current !== node && isClutterElement(current)) return null;
    if (checkComputed && current !== node && (styleSaysHidden(current) || isInsideClutter(current))) return null;

    const frag = document.createDocumentFragment();
    if (tag === 'IMG') {
      if (current.hasAttribute('hidden')) return null;
      const src = sanitizeImageSource(current);
      if (!src) return null;
      if (checkComputed) {
        const w = current.naturalWidth || current.width || 0;
        const h = current.naturalHeight || current.height || 0;
        if (w > 0 && h > 0 && w <= 2 && h <= 2) return null;
      }
      const img = document.createElement('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', current.getAttribute('alt') || '');
      img.setAttribute('loading', 'eager');
      img.setAttribute('decoding', 'async');
      img.setAttribute('draggable', 'false');
      if (current.hasAttribute('title')) img.setAttribute('title', current.getAttribute('title'));
      return img;
    }
    if (tag === 'A') {
      const a = document.createElement('a');
      const href = sanitizeLink(current.getAttribute('href') || '');
      if (href) {
        a.setAttribute('href', href);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer nofollow');
      }
      copySafeAttributes(current, a);
      appendChildren(current, a);
      return a;
    }
    if (ALLOWED_TAGS.has(tag)) {
      const el = document.createElement(tag.toLowerCase());
      copySafeAttributes(current, el);
      if (tag === 'TD' || tag === 'TH') {
        if (current.hasAttribute('colspan')) el.setAttribute('colspan', current.getAttribute('colspan'));
        if (current.hasAttribute('rowspan')) el.setAttribute('rowspan', current.getAttribute('rowspan'));
      }
      if (tag === 'OL' && current.hasAttribute('start')) {
        const start = parseInt(current.getAttribute('start'), 10);
        if (Number.isFinite(start)) el.setAttribute('start', String(start));
      }
      appendChildren(current, el);
      return el;
    }
    appendChildren(current, frag);
    return frag;
  }

  function appendChildren(source, target) {
    const children = getEffectiveChildren(source);
    for (let i = 0; i < children.length; i++) {
      const cloned = clone(children[i]);
      if (cloned) target.appendChild(cloned);
    }
  }

  const holder = document.createDocumentFragment();
  const result = clone(node);
  if (result) holder.appendChild(result);
  return holder;
}

function sanitizeDetachedFragment(frag) {
  function walk(node) {
    const out = document.createDocumentFragment();
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.nodeType === 3) { out.appendChild(document.createTextNode(child.nodeValue)); continue; }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName.toUpperCase();
      if (tag === 'MATH') {
        const m = cloneMathML(child);
        if (m) out.appendChild(m);
        continue;
      }
      if (isClutterElement(child)) continue;
      if (tag === 'IMG') {
        const src = sanitizeImageSource(child);
        if (!src) continue;
        const img = document.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', child.getAttribute('alt') || '');
        img.setAttribute('loading', 'eager');
        img.setAttribute('decoding', 'async');
        img.setAttribute('draggable', 'false');
        if (child.hasAttribute('title')) img.setAttribute('title', child.getAttribute('title'));
        out.appendChild(img);
        continue;
      }
      if (tag === 'A') {
        const a = document.createElement('a');
        const href = sanitizeLink(child.getAttribute('href') || '');
        if (href) {
          a.setAttribute('href', href);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer nofollow');
        }
        copySafeAttributes(child, a);
        a.appendChild(walk(child));
        out.appendChild(a);
        continue;
      }
      if (ALLOWED_TAGS.has(tag)) {
        const clean = document.createElement(tag.toLowerCase());
        copySafeAttributes(child, clean);
        if (tag === 'TD' || tag === 'TH') {
          if (child.hasAttribute('colspan')) clean.setAttribute('colspan', child.getAttribute('colspan'));
          if (child.hasAttribute('rowspan')) clean.setAttribute('rowspan', child.getAttribute('rowspan'));
        }
        if (tag === 'OL' && child.hasAttribute('start')) {
          const start = parseInt(child.getAttribute('start'), 10);
          if (Number.isFinite(start)) clean.setAttribute('start', String(start));
        }
        clean.appendChild(walk(child));
        out.appendChild(clean);
        continue;
      }
      out.appendChild(walk(child));
    }
    return out;
  }
  return walk(frag);
}

function cleanupLeadingNoise(fragment, title) {
  const headings = Array.from(fragment.querySelectorAll('h1, h2'));
  for (let i = 0; i < headings.length; i++) {
    if (normalizeForMatch(headings[i].textContent || '') === normalizeForMatch(title)) {
      headings[i].remove();
      break;
    }
  }
  let guard = 0;
  while (fragment.firstElementChild && guard < 3) {
    guard += 1;
    const el = fragment.firstElementChild;
    const txt = collapseSpace(el.textContent || '');
    if (!txt && !el.querySelector('img, math')) { el.remove(); continue; }
    const links = el.querySelectorAll('a');
    if (links.length > 0 && txt.length < 48) {
      let linkChars = 0;
      links.forEach(function (a) { linkChars += collapseSpace(a.textContent || '').length; });
      if (linkChars >= txt.replace(/[,·•/|]/g, '').trim().length * 0.85) { el.remove(); continue; }
    }
    break;
  }
}

export function extractDocument() {
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
    const selText = collapseSpace(selection.toString());
    const range = selection.getRangeAt(0);
    const selAnchorEl = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    const selHidden = !!(selAnchorEl && (isHiddenInPage(selAnchorEl) || (selAnchorEl.getClientRects && selAnchorEl.getClientRects().length === 0)));
    if (selText.length > 0 && !selHidden) {
      const cleanFrag = sanitizeDetachedFragment(range.cloneContents());
      const holder = document.createElement('div');
      holder.appendChild(cleanFrag);

      let title = '';
      const firstHeading = holder.querySelector('h1, h2, h3, h4');
      if (firstHeading) title = collapseSpace(firstHeading.textContent || '');
      if (!title) title = extractTitle(null);

      const dir = detectDocumentDirection(selAnchorEl, holder, title);
      const fragment = document.createDocumentFragment();
      while (holder.firstChild) fragment.appendChild(holder.firstChild);
      if (firstHeading) {
        const stillThere = Array.from(fragment.querySelectorAll('h1, h2, h3, h4'))[0];
        if (stillThere) stillThere.remove();
      }
      return { title: title || 'Selección', fragment: fragment, fromSelection: true, dir: dir };
    }
  }

  const bestEl = findBestContainer();
  const title = extractTitle(bestEl);
  const fragment = cloneSanitized(bestEl, { checkComputed: true });
  cleanupLeadingNoise(fragment, title);
  const dir = detectDocumentDirection(bestEl, fragment, title);
  return { title: title, fragment: fragment, fromSelection: false, dir: dir };
}
