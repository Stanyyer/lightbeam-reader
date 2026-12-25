/* ------------------------------------------------------------------ *
 *  MÓDULO 8: CONTROLADOR PRINCIPAL DEL LECTOR Y DASHBOARD
 * ------------------------------------------------------------------ */

import {
  VERSION,
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  PROGRESS_KEY,
  MAX_SAVED_URLS,
  UI_MONO,
  FONT_STACKS,
  PAPER_MODULES,
  HARDWARE_MODULES,
  PRESETS,
  WCAG_SPACING_PATCH,
  MODE_LABELS,
  MODE_DESCS,
  DEFAULTS,
  LIMITS,
  LIGHT_PRESETS,
  clamp,
  normalizeHost,
  sanitizeSettings,
  computeOptics,
  describeSurroundContrast,
  resolveCircadianPresetKey,
  resolvePresetKey,
  computeAdaptiveBlockPause
} from './config.js';

import { getPaperTextureUrl, getMetalTextureUrl } from './textures.js';
import {
  setSafeHTML,
  collapseSpace,
  normalizedPageKey,
  copyTextToClipboard,
  getShadowSelection
} from './dom-utils.js';
import { extractDocument } from './extractor.js';
import {
  createHighlightId,
  escapeHighlightId,
  wrapRangeWithMarks,
  buildHighlightAnchor,
  restoreHighlightsInDOM,
  unwrapHighlightMarks,
  loadPageHighlights,
  savePageHighlights,
  formatHighlightsMarkdown
} from './highlights.js';
import { buildReaderStyles } from './styles.js';
import { ICONS, buildReaderMarkup } from './markup.js';

export function initLamparaLectora(adapter) {
  const storage = adapter && adapter.storage ? adapter.storage : {
    getValue: function (key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) { return fallback; }
    },
    setValue: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* nada */ }
    }
  };

  function currentHost() {
    return normalizeHost(location.hostname || '');
  }

  function loadInitialSettings() {
    const v4 = storage.getValue(STORAGE_KEY, null);
    if (v4 && typeof v4 === 'object') return sanitizeSettings(v4);
    const v3 = storage.getValue(LEGACY_STORAGE_KEY, null);
    if (v3 && typeof v3 === 'object') return sanitizeSettings(v3);
    return sanitizeSettings({});
  }

  let settings = loadInitialSettings();
  let saveTimer = 0;

  function saveSettings() {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      saveTimer = 0;
      storage.setValue(STORAGE_KEY, Object.assign({}, settings));
    }, 90);
  }

  function saveSettingsNow() {
    if (saveTimer) { window.clearTimeout(saveTimer); saveTimer = 0; }
    storage.setValue(STORAGE_KEY, Object.assign({}, settings));
  }

  function isHostBlocked(host) {
    const h = normalizeHost(host || currentHost());
    if (!h || !Array.isArray(settings.blockedHosts) || !settings.blockedHosts.length) return false;
    for (let i = 0; i < settings.blockedHosts.length; i++) {
      const rule = normalizeHost(settings.blockedHosts[i]);
      if (!rule) continue;
      if (h === rule || h.endsWith('.' + rule)) return true;
    }
    return false;
  }

  function addBlockedHost(raw) {
    const h = normalizeHost(raw);
    if (!h) return false;
    if (!Array.isArray(settings.blockedHosts)) settings.blockedHosts = [];
    if (settings.blockedHosts.indexOf(h) === -1) {
      settings.blockedHosts.push(h);
      saveSettingsNow();
    }
    return true;
  }

  function removeBlockedHost(raw) {
    const h = normalizeHost(raw);
    if (!Array.isArray(settings.blockedHosts)) return;
    settings.blockedHosts = settings.blockedHosts.filter(function (item) { return normalizeHost(item) !== h; });
    saveSettingsNow();
  }

  function loadPageProgress(expectedTitle) {
    const map = storage.getValue(PROGRESS_KEY, {});
    if (!map || typeof map !== 'object') return null;
    const entry = map[normalizedPageKey()];
    if (!entry || typeof entry.line !== 'number' || !Number.isFinite(entry.line)) return null;
    if (entry.title && expectedTitle && entry.title !== String(expectedTitle).slice(0, 80)) return null;
    return entry;
  }

  function savePageProgress(r) {
    if (!r || r.fromSelection || !r.totalLines) return;
    const key = normalizedPageKey();
    const map = storage.getValue(PROGRESS_KEY, {});
    const next = map && typeof map === 'object' ? Object.assign({}, map) : {};
    if (r.currentLine <= 0 || r.finished) delete next[key];
    else {
      next[key] = {
        line: r.currentLine,
        total: r.totalLines,
        title: String(r.docTitle || '').slice(0, 80),
        ts: Date.now()
      };
      const keys = Object.keys(next);
      if (keys.length > MAX_SAVED_URLS) {
        keys.sort(function (a, b) { return (next[a].ts || 0) - (next[b].ts || 0); });
        for (let i = 0; i < keys.length - MAX_SAVED_URLS; i++) delete next[keys[i]];
      }
    }
    storage.setValue(PROGRESS_KEY, next);
  }

  /* ------------------------------------------------------------------ *
   *  ESTADO GLOBAL Y DIAGNÓSTICO
   * ------------------------------------------------------------------ */

  let reader = null;
  let launcherHost = null;
  let readerEverOpened = false;
  let pendingOpen = false;
  let altLKeyDownAt = 0;

  const diag = {
    startedAt: Date.now(),
    readyAtStart: document.readyState,
    inFrame: (function () { try { return window.top !== window; } catch (_) { return true; } })(),
    keyLog: [],
    altL: { keydown: 0, handled: 0, ignoredRepeat: 0, keyup: 0, toggles: 0, bubbleKeydown: 0 },
    lastError: '',
    openLock: null,
    panel: null
  };

  /* ------------------------------------------------------------------ *
   *  BOTÓN FLOTANTE Y AUDIO SINTETIZADO (TONO FIJO SIN ISE)
   * ------------------------------------------------------------------ */

  function createLauncher() {
    if (launcherHost) return launcherHost;
    const host = document.createElement('div');
    host.id = 'lampara-lectora-launcher';
    host.style.cssText = 'all: initial !important; position: fixed !important; right: max(18px, env(safe-area-inset-right, 0px)) !important; bottom: max(18px, env(safe-area-inset-bottom, 0px)) !important; z-index: 2147483646 !important; display: block !important; pointer-events: auto !important;';
    const shadow = host.attachShadow({ mode: 'open' });
    setSafeHTML(shadow, `
      <style>
        :host { all: initial; }
        button {
          all: unset; box-sizing: border-box; width: 40px; height: 40px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: rgb(16 19 25 / 0.84); border: 1px solid rgb(207 216 227 / 0.28); color: #d8e1eb;
          cursor: pointer; box-shadow: 0 8px 22px rgb(0 0 0 / 0.36); opacity: 0.72;
          backdrop-filter: blur(8px); transition: opacity 0.18s ease, transform 0.18s ease, background 0.18s ease;
        }
        button:hover { opacity: 1; transform: translateY(-2px); background: rgb(22 26 36 / 0.96); }
        svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; display: block; }
      </style>
      <button type="button" aria-label="Abrir modo lectura (Alt+L)" title="Abrir Lightbeam Reader (Alt+L)">
        <svg viewBox="0 0 24 24"><path d="M8.7 14.9a6 6 0 1 1 6.6 0c-.7.6-1.1 1.3-1.2 2.1H9.9c-.1-.8-.5-1.5-1.2-2.1z"/><path d="M9.8 19.5h4.4M10.4 21.5h3.2M12 3v1.3"/></svg>
      </button>
    `);
    const btn = shadow.querySelector('button');
    btn.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openReader(); });
    document.documentElement.appendChild(host);
    launcherHost = host;
    return host;
  }

  function removeLauncherHost() {
    if (launcherHost && launcherHost.parentNode) launcherHost.parentNode.removeChild(launcherHost);
    launcherHost = null;
  }

  function syncLauncherVisibility() {
    if (reader || isHostBlocked()) {
      if (launcherHost) removeLauncherHost();
      return;
    }
    if (settings.showButton && readerEverOpened) {
      const host = createLauncher();
      host.style.setProperty('display', 'block', 'important');
    } else if (launcherHost) {
      removeLauncherHost();
    }
  }

  function playClick(r, strength) {
    if (!settings.clickSound || !r) return;
    const nowMs = performance.now();
    if (nowMs - r.lastClickAt < 32) return;
    r.lastClickAt = nowMs;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!r.audio) r.audio = new AC();
      if (r.audio.state === 'suspended') r.audio.resume().catch(function () {});
      const ctx = r.audio;
      const t = ctx.currentTime;
      const level = clamp((strength || 1) * 0.04, 0.012, 0.06);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      // Tono fijo (165 Hz) para evitar efecto de estado cambiante en memoria de trabajo (ISE)
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(72, t + 0.036);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.068);
    } catch (_) { /* no disponible */ }
  }

  /* ------------------------------------------------------------------ *
   *  ANCLA VISUAL (BIÓNICA), BUSCADOR, TOC, NOTAS Y SITIOS RESTRINGIDOS
   * ------------------------------------------------------------------ */

  function renderBlockedHostsUI(r) {
    if (!r || !r.refs || !r.refs.blockList) return;
    const wrap = r.refs.blockList;
    wrap.textContent = '';
    const list = Array.isArray(settings.blockedHosts) ? settings.blockedHosts : [];
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'lf-chips-empty';
      empty.textContent = 'Ningún sitio restringido todavía.';
      wrap.appendChild(empty);
      return;
    }
    list.forEach(function (host) {
      const chip = document.createElement('span');
      chip.className = 'lf-chip';
      const label = document.createElement('span');
      label.textContent = host;
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '×';
      del.title = 'Quitar ' + host;
      del.addEventListener('click', function () {
        removeBlockedHost(host);
        renderBlockedHostsUI(r);
        showToast(r, 'Permitido: ' + host);
      });
      chip.appendChild(label);
      chip.appendChild(del);
      wrap.appendChild(chip);
    });
  }

  function applyBionicReading(r, enable) {
    if (!r || !r.refs || !r.refs.content) return;
    const content = r.refs.content;
    content.querySelectorAll('span.lf-bio').forEach(function (span) {
      const parent = span.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(span.textContent || ''), span);
      parent.normalize();
    });
    if (!enable) return;

    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{3,}/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || p.closest('pre, code, kbd, samp, script, style, math, mark.lf-find')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach(function (textNode) {
      const parts = textNode.nodeValue.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{3,})/);
      if (parts.length <= 1) return;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part) continue;
        if (i % 2 === 1) {
          const cut = Math.max(1, Math.min(part.length - 1, Math.ceil(part.length * 0.42)));
          const span = document.createElement('span');
          span.className = 'lf-bio';
          span.textContent = part.slice(0, cut);
          frag.appendChild(span);
          frag.appendChild(document.createTextNode(part.slice(cut)));
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      }
      if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  function clearSearchMarks(r) {
    if (!r || !r.refs) return;
    r.refs.content.querySelectorAll('mark.lf-find').forEach(function (m) {
      const p = m.parentNode;
      if (!p) return;
      p.replaceChild(document.createTextNode(m.textContent || ''), m);
      p.normalize();
    });
    r.searchMatches = [];
    r.searchIndex = -1;
    r.refs.searchCount.textContent = '0 / 0';
  }

  function runSearch(r, query) {
    clearSearchMarks(r);
    const q = String(query || '').trim();
    if (!q || q.length < 2) {
      if (settings.bionicMode) applyBionicReading(r, true);
      return;
    }
    // Retirar temporalmente spans biónicos para que coincidencias no queden partidas entre nodos
    if (settings.bionicMode) applyBionicReading(r, false);

    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const walker = document.createTreeWalker(r.refs.content, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentElement;
        if (!p || p.closest('script, style, math')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && re.test(node.nodeValue)) { re.lastIndex = 0; nodes.push(node); }
    }
    const matches = [];
    nodes.forEach(function (tn) {
      const text = tn.nodeValue;
      re.lastIndex = 0;
      let last = 0;
      let m;
      const frag = document.createDocumentFragment();
      while ((m = re.exec(text)) !== null) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const mark = document.createElement('mark');
        mark.className = 'lf-find';
        mark.textContent = m[0];
        frag.appendChild(mark);
        matches.push(mark);
        last = m.index + m[0].length;
        if (matches.length >= 250) break;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    });
    r.searchMatches = matches;
    if (matches.length > 0) {
      r.searchIndex = 0;
      focusSearchMatch(r, 0);
    }
  }

  function focusSearchMatch(r, idx) {
    if (!r || !r.searchMatches || !r.searchMatches.length) return;
    const len = r.searchMatches.length;
    const next = ((idx % len) + len) % len;
    r.searchMatches.forEach(function (el, i) { el.classList.toggle('is-current', i === next); });
    r.searchIndex = next;
    r.refs.searchCount.textContent = (next + 1) + ' / ' + len;
    const rect = r.searchMatches[next].getBoundingClientRect();
    jumpToNearestLineAtClientY(r, rect.top + rect.height / 2);
  }

  function setSearchOpen(r, open) {
    if (!r || !r.refs) return;
    const want = !!open;
    r.searchOpen = want;
    r.refs.searchbar.classList.toggle('is-open', want);
    r.refs.searchbar.setAttribute('aria-hidden', want ? 'false' : 'true');
    r.refs.searchBtn.classList.toggle('is-active', want);
    if (want) {
      showBar(r);
      window.requestAnimationFrame(function () {
        if (reader === r) { r.refs.searchInput.focus(); r.refs.searchInput.select(); }
      });
    } else {
      clearSearchMarks(r);
      r.refs.searchInput.value = '';
      if (settings.bionicMode) applyBionicReading(r, true);
    }
  }

  function buildToc(r) {
    if (!r || !r.refs) return;
    const list = r.refs.tocList;
    list.textContent = '';
    const headings = Array.from(r.refs.content.querySelectorAll('h1, h2, h3, h4'));
    if (!headings.length) {
      const empty = document.createElement('div');
      empty.className = 'lf-toc-empty';
      empty.textContent = 'Este artículo no tiene subtítulos.';
      list.appendChild(empty);
      return;
    }
    headings.forEach(function (h) {
      const txt = collapseSpace(h.textContent || '');
      if (!txt) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lf-toc-item';
      btn.dataset.lvl = h.tagName.slice(1);
      btn.textContent = txt;
      btn.addEventListener('click', function () {
        const rect = h.getBoundingClientRect();
        jumpToNearestLineAtClientY(r, rect.top + rect.height / 2);
        setTocOpen(r, false);
      });
      list.appendChild(btn);
    });
  }

  function setTocOpen(r, open) {
    if (!r || !r.refs) return;
    const want = !!open;
    r.tocOpen = want;
    r.refs.toc.classList.toggle('is-open', want);
    r.refs.toc.setAttribute('aria-hidden', want ? 'false' : 'true');
    r.refs.tocBtn.setAttribute('aria-expanded', want ? 'true' : 'false');
    r.refs.tocBtn.classList.toggle('is-active', want);
    if (want) { buildToc(r); showBar(r); }
  }

  function hideSelectionPill(r) {
    if (!r || !r.refs || !r.refs.selPill) return;
    r.refs.selPill.classList.remove('is-visible');
  }

  function updateSelectionPill(r) {
    if (!r || !r.open || !r.refs.selPill) return;
    const sel = getShadowSelection(r);
    if (!sel) { hideSelectionPill(r); return; }
    const text = collapseSpace(sel.toString());
    if (!text || text.length < 2) { hideSelectionPill(r); return; }
    try {
      const range = sel.getRangeAt(0);
      if (!r.refs.content.contains(range.commonAncestorContainer)) { hideSelectionPill(r); return; }
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) { hideSelectionPill(r); return; }
      const x = clamp(rect.left + rect.width / 2, 74, window.innerWidth - 74);
      const y = clamp(rect.top, 64, window.innerHeight - 24);
      r.refs.selPill.style.left = Math.round(x) + 'px';
      r.refs.selPill.style.top = Math.round(y) + 'px';
      r.refs.selPill.classList.add('is-visible');
    } catch (_) {
      hideSelectionPill(r);
    }
  }

  function renderNotesDrawer(r) {
    if (!r || !r.refs || !r.refs.notesList) return;
    const list = r.refs.notesList;
    list.textContent = '';
    if (!r.highlights.length) {
      const empty = document.createElement('div');
      empty.className = 'lf-toc-empty';
      empty.textContent = 'Aún no tienes subrayados en esta página. Selecciona cualquier fragmento de texto y pulsa "Subrayar" o la tecla H. Tus notas se guardan automáticamente para esta URL.';
      list.appendChild(empty);
      return;
    }
    r.highlights.forEach(function (item) {
      const card = document.createElement('div');
      card.className = 'lf-note-card';
      const quote = document.createElement('div');
      quote.className = 'lf-note-quote';
      quote.textContent = item.text;

      const actions = document.createElement('div');
      actions.className = 'lf-note-actions';

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'lf-mini-btn';
      jumpBtn.textContent = 'Ir al texto';
      jumpBtn.addEventListener('click', function () {
        const mark = r.refs.content.querySelector('mark.lf-hl[data-hl-id="' + escapeHighlightId(item.id) + '"]');
        if (mark) {
          const rect = mark.getBoundingClientRect();
          jumpToNearestLineAtClientY(r, rect.top + rect.height / 2);
          setNotesOpen(r, false);
        } else {
          showToast(r, 'No se ubicó la marca en esta vista');
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'lf-mini-btn is-danger';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', function () {
        unwrapHighlightMarks(r.refs.content, item.id);
        r.highlights = r.highlights.filter(function (h) { return h.id !== item.id; });
        if (!r.fromSelection) savePageHighlights(storage, r.highlights, r.docTitle);
        updateNotesBadge(r);
        renderNotesDrawer(r);
        showToast(r, 'Subrayado eliminado');
      });

      actions.appendChild(jumpBtn);
      actions.appendChild(delBtn);
      card.appendChild(quote);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function setNotesOpen(r, open) {
    if (!r || !r.refs) return;
    const want = !!open;
    if (want && r.settingsOpen) setSettingsOpen(r, false);
    r.notesOpen = want;
    r.refs.notesDrawer.classList.toggle('is-open', want);
    r.refs.notesDrawer.setAttribute('aria-hidden', want ? 'false' : 'true');
    r.refs.notesBtn.setAttribute('aria-expanded', want ? 'true' : 'false');
    if (want) { renderNotesDrawer(r); showBar(r); }
  }

  function highlightCurrentSelection(r) {
    if (!r || !r.open) return false;
    const sel = getShadowSelection(r);
    if (!sel) return false;
    const text = collapseSpace(sel.toString());
    if (!text) return false;
    const range = sel.getRangeAt(0);
    if (!r.refs.content.contains(range.commonAncestorContainer)) return false;

    const hlId = createHighlightId();
    const wrapped = wrapRangeWithMarks(range, hlId, r.refs.content);
    try { sel.removeAllRanges(); } catch (_) { /* nada */ }
    hideSelectionPill(r);

    if (wrapped === 0) {
      showToast(r, 'No se pudo marcar esa selección');
      return false;
    }

    const anchor = buildHighlightAnchor(r.refs.content, text, hlId);
    r.highlights.push(anchor);
    if (!r.fromSelection) savePageHighlights(storage, r.highlights, r.docTitle);
    updateNotesBadge(r);
    if (r.notesOpen) renderNotesDrawer(r);
    showToast(r, 'Subrayado guardado (' + r.highlights.length + ')');
    return true;
  }

  function updateNotesBadge(r) {
    if (!r || !r.refs) return;
    const count = r.highlights.length;
    r.refs.notesBadge.textContent = String(count);
    r.refs.notesBadge.classList.toggle('has-items', count > 0);
    r.refs.notesBtn.classList.toggle('is-active', count > 0 || r.notesOpen);
  }

  function exportHighlightsMarkdown(r) {
    if (!r) return;
    if (!r.highlights.length) { showToast(r, 'Selecciona texto y pulsa H para subrayar'); return; }
    const md = formatHighlightsMarkdown(r.docTitle, location.href, r.highlights);
    copyTextToClipboard(md, function (ok) {
      showToast(r, ok ? r.highlights.length + ' notas copiadas en Markdown' : 'No se pudo copiar');
    });
  }

  function toggleFullscreen(r) {
    if (!r) return;
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      else if (r.host.requestFullscreen) r.host.requestFullscreen().catch(function () {});
    } catch (_) { /* no disponible */ }
  }

  /* ------------------------------------------------------------------ *
   *  LECTURA EN VOZ ALTA SINCRONIZADA (TTS NATIVO)
   * ------------------------------------------------------------------ */

  function clearTtsHighlight(r) {
    if (!r || !r.refs || !r.refs.content) return;
    r.refs.content.querySelectorAll('.lf-tts-block').forEach(function (el) {
      el.classList.remove('lf-tts-block');
    });
  }

  function updateTtsUI(r) {
    if (!r || !r.refs || !r.refs.ttsBtn) return;
    const active = !!r.ttsActive;
    r.refs.ttsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    r.refs.ttsBtn.classList.toggle('is-active', active);
    r.refs.ttsBtn.title = active ? 'Detener lectura en voz alta (V)' : 'Leer en voz alta sincronizado (V)';
  }

  function stopTts(r, silent) {
    if (r && r.ttsFallbackTimer) {
      window.clearInterval(r.ttsFallbackTimer);
      r.ttsFallbackTimer = 0;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) { /* nada */ }
    }
    if (!r) return;
    r.ttsToken = (r.ttsToken || 0) + 1;
    const wasActive = !!r.ttsActive;
    r.ttsActive = false;
    clearTtsHighlight(r);
    updateTtsUI(r);
    if (wasActive && !silent) showToast(r, 'Lectura en voz alta detenida');
  }

  function speakBlockAt(r, blockIdx, token) {
    if (!r || reader !== r || !r.open || r.disposed || r.ttsToken !== token) return;
    if (r.ttsFallbackTimer) {
      window.clearInterval(r.ttsFallbackTimer);
      r.ttsFallbackTimer = 0;
    }
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      stopTts(r, true);
      showToast(r, 'Voz no disponible en este navegador');
      return;
    }
    const readable = r.blocks.filter(function (b) { return b.min >= 0 && b.el && collapseSpace(b.el.textContent || '').length > 0; });
    if (blockIdx >= readable.length) {
      stopTts(r, true);
      showToast(r, 'Lectura en voz alta finalizada');
      return;
    }
    const blk = readable[blockIdx];
    const text = collapseSpace(blk.el.textContent || '');
    const textLen = Math.max(1, text.length);
    const lineSpan = Math.max(1, (blk.max - blk.min) + 1);
    const rate = clamp(Number(settings.ttsRate) || 1.0, 0.7, 1.8);
    clearTtsHighlight(r);
    blk.el.classList.add('lf-tts-block');
    setActiveLine(r, blk.min, { resetProgress: true, sound: false });

    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = rate;
    const docLang = (document.documentElement && document.documentElement.lang) || (r.dir === 'rtl' ? 'ar' : 'es');
    if (docLang) utter.lang = docLang;

    let sawBoundary = false;
    let lastSyncedLine = blk.min;
    const syncToRatio = function (ratio) {
      if (reader !== r || !r.open || !r.ttsActive || r.ttsToken !== token) return;
      const clamped = clamp(ratio, 0, 0.999);
      const targetLine = clamp(blk.min + Math.floor(clamped * lineSpan), blk.min, blk.max);
      if (targetLine !== lastSyncedLine) {
        lastSyncedLine = targetLine;
        setActiveLine(r, targetLine, { resetProgress: false, sound: false });
      }
      r.lineProgress = (clamped * lineSpan) - Math.floor(clamped * lineSpan);
      wakeAnimation(r);
    };

    utter.onboundary = function (ev) {
      if (typeof ev.charIndex === 'number' && ev.charIndex >= 0) {
        sawBoundary = true;
        if (r.ttsFallbackTimer) {
          window.clearInterval(r.ttsFallbackTimer);
          r.ttsFallbackTimer = 0;
        }
        syncToRatio(ev.charIndex / textLen);
      }
    };

    // Respaldo por tiempo para navegadores/voces que no disparan onboundary
    const estDurationMs = Math.max(900, (textLen / (14.5 * rate)) * 1000);
    const startedAt = performance.now();
    if (lineSpan > 1) {
      r.ttsFallbackTimer = window.setInterval(function () {
        if (sawBoundary || reader !== r || !r.open || !r.ttsActive || r.ttsToken !== token) {
          if (r.ttsFallbackTimer) { window.clearInterval(r.ttsFallbackTimer); r.ttsFallbackTimer = 0; }
          return;
        }
        const elapsed = performance.now() - startedAt;
        syncToRatio(elapsed / estDurationMs);
      }, 140);
    }

    utter.onend = function () {
      if (r.ttsFallbackTimer) { window.clearInterval(r.ttsFallbackTimer); r.ttsFallbackTimer = 0; }
      if (reader === r && r.open && r.ttsActive && r.ttsToken === token) {
        speakBlockAt(r, blockIdx + 1, token);
      }
    };
    utter.onerror = function () {
      if (r.ttsFallbackTimer) { window.clearInterval(r.ttsFallbackTimer); r.ttsFallbackTimer = 0; }
      if (reader === r && r.ttsToken === token) stopTts(r, true);
    };
    try {
      synth.speak(utter);
    } catch (_) {
      stopTts(r, true);
      showToast(r, 'No se pudo iniciar la síntesis de voz');
    }
  }

  function toggleTts(r) {
    if (!r || reader !== r || !r.open) return;
    if (r.ttsActive) {
      stopTts(r, false);
      return;
    }
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast(r, 'Tu navegador no soporta lectura en voz alta');
      return;
    }
    r.playing = false;
    updatePlayUI(r);
    const readable = r.blocks.filter(function (b) { return b.min >= 0 && b.el && collapseSpace(b.el.textContent || '').length > 0; });
    if (!readable.length) {
      showToast(r, 'No hay texto para leer en voz alta');
      return;
    }
    let startIdx = readable.findIndex(function (b) { return r.currentLine >= b.min && r.currentLine <= b.max; });
    if (startIdx === -1) startIdx = readable.findIndex(function (b) { return b.min >= r.currentLine; });
    if (startIdx === -1) startIdx = 0;

    try { window.speechSynthesis.cancel(); } catch (_) { /* nada */ }
    r.ttsToken = (r.ttsToken || 0) + 1;
    r.ttsActive = true;
    updateTtsUI(r);
    showToast(r, 'Leyendo en voz alta (' + Number(settings.ttsRate || 1).toFixed(1) + '×)');
    speakBlockAt(r, startIdx, r.ttsToken);
  }

  function restartTtsFromCurrentLine(r) {
    if (!r || reader !== r || !r.open || !r.ttsActive) return;
    const readable = r.blocks.filter(function (b) { return b.min >= 0 && b.el && collapseSpace(b.el.textContent || '').length > 0; });
    if (!readable.length) return;
    let targetIdx = readable.findIndex(function (b) { return r.currentLine >= b.min && r.currentLine <= b.max; });
    if (targetIdx === -1) targetIdx = readable.findIndex(function (b) { return b.min >= r.currentLine; });
    if (targetIdx === -1) targetIdx = readable.length - 1;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) { /* nada */ }
    r.ttsToken = (r.ttsToken || 0) + 1;
    speakBlockAt(r, targetIdx, r.ttsToken);
  }

  /* ------------------------------------------------------------------ *
   *  APERTURA, CIERRE Y APLICACIÓN DE MÓDULOS + ÓPTICA EN VIVO
   * ------------------------------------------------------------------ */

  function isAutoMode(mode) {
    return mode === 'sweep';
  }

  function openReader() {
    if (reader) return;

    const html = document.documentElement;
    const body = document.body;
    const lock = {
      scrollX: window.scrollX || window.pageXOffset || 0,
      scrollY: window.scrollY || window.pageYOffset || 0,
      htmlOverflow: html.style.getPropertyValue('overflow'),
      htmlOverflowPriority: html.style.getPropertyPriority('overflow'),
      bodyOverflow: body ? body.style.getPropertyValue('overflow') : '',
      bodyOverflowPriority: body ? body.style.getPropertyPriority('overflow') : '',
      bodyPaddingRight: body ? body.style.getPropertyValue('padding-right') : '',
      bodyPaddingRightPriority: body ? body.style.getPropertyPriority('padding-right') : '',
      active: document.activeElement && document.activeElement !== document.body ? document.activeElement : null
    };
    diag.openLock = lock;

    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
    if (body && scrollbarWidth > 0) {
      const current = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.setProperty('padding-right', (current + scrollbarWidth) + 'px', 'important');
    }
    html.style.setProperty('overflow', 'hidden', 'important');
    if (body) body.style.setProperty('overflow', 'hidden', 'important');

    let extracted;
    try { extracted = extractDocument(); }
    catch (_) { extracted = { title: collapseSpace(document.title) || 'Documento', fragment: document.createDocumentFragment(), fromSelection: false, dir: 'ltr' }; }

    const host = document.createElement('div');
    host.id = 'lampara-lectora-host';
    host.style.cssText = 'all: initial !important; position: fixed !important; inset: 0 !important; width: 100% !important; height: 100% !important; z-index: 2147483647 !important; display: block !important; margin: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden !important; pointer-events: auto !important; contain: layout style paint !important;';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-label', 'Lightbeam Reader');
    host.tabIndex = -1;
    const shadow = host.attachShadow({ mode: 'open' });
    setSafeHTML(shadow, '<style>' + buildReaderStyles() + '</style>' + buildReaderMarkup(currentHost()));

    const refs = {
      root: shadow.getElementById('lf-root'),
      stage: shadow.getElementById('lf-stage'),
      paper: shadow.getElementById('lf-paper'),
      clip: shadow.getElementById('lf-clip'),
      track: shadow.getElementById('lf-track'),
      title: shadow.getElementById('lf-title'),
      meta: shadow.getElementById('lf-meta'),
      sourceTag: shadow.getElementById('lf-source-tag'),
      content: shadow.getElementById('lf-content'),
      topbarLamp: shadow.getElementById('lf-topbar-lamp'),
      carriage: shadow.getElementById('lf-carriage'),
      selPill: shadow.getElementById('lf-sel-pill'),
      topbar: shadow.getElementById('lf-topbar'),
      close: shadow.getElementById('lf-close'),
      tocBtn: shadow.getElementById('lf-toc-btn'),
      toc: shadow.getElementById('lf-toc'),
      tocClose: shadow.getElementById('lf-toc-close'),
      tocList: shadow.getElementById('lf-toc-list'),
      notesDrawer: shadow.getElementById('lf-notes-drawer'),
      notesClose: shadow.getElementById('lf-notes-close'),
      notesList: shadow.getElementById('lf-notes-list'),
      notesCopy: shadow.getElementById('lf-notes-copy'),
      progressWrap: shadow.getElementById('lf-progress-wrap'),
      progressText: shadow.getElementById('lf-progress-text'),
      progressFill: shadow.getElementById('lf-progress-fill'),
      lightSelect: shadow.getElementById('lf-light-select'),
      searchBtn: shadow.getElementById('lf-search-btn'),
      searchbar: shadow.getElementById('lf-searchbar'),
      searchInput: shadow.getElementById('lf-search-input'),
      searchCount: shadow.getElementById('lf-search-count'),
      searchPrev: shadow.getElementById('lf-search-prev'),
      searchNext: shadow.getElementById('lf-search-next'),
      searchClose: shadow.getElementById('lf-search-close'),
      notesBtn: shadow.getElementById('lf-notes-btn'),
      notesBadge: shadow.getElementById('lf-notes-badge'),
      ttsBtn: shadow.getElementById('lf-tts-btn'),
      lampBtn: shadow.getElementById('lf-lamp-btn'),
      lampHero: shadow.getElementById('lf-lamp-hero'),
      lampHeroState: shadow.getElementById('lf-lamp-hero-state'),
      fontDec: shadow.getElementById('lf-font-dec'),
      fontInc: shadow.getElementById('lf-font-inc'),
      fontQuick: shadow.getElementById('lf-font-quick'),
      circadianNow: shadow.getElementById('lf-circadian-now'),
      wcagApply: shadow.getElementById('lf-wcag-apply'),
      modeDesc: shadow.getElementById('lf-mode-desc'),
      opticsBeam: shadow.getElementById('lf-optics-beam'),
      opticsKelvin: shadow.getElementById('lf-optics-kelvin'),
      opticsDir: shadow.getElementById('lf-optics-dir'),
      playBtn: shadow.getElementById('lf-play-btn'),
      fullBtn: shadow.getElementById('lf-full-btn'),
      settingsBtn: shadow.getElementById('lf-settings-btn'),
      settings: shadow.getElementById('lf-settings'),
      settingsClose: shadow.getElementById('lf-settings-close'),
      resetBtn: shadow.getElementById('lf-reset-btn'),
      blockCurrent: shadow.getElementById('lf-block-current'),
      blockInput: shadow.getElementById('lf-block-input'),
      blockAdd: shadow.getElementById('lf-block-add'),
      blockList: shadow.getElementById('lf-block-list'),
      toast: shadow.getElementById('lf-toast'),
      toastMsg: shadow.getElementById('lf-toast-msg'),
      toastUndo: shadow.getElementById('lf-toast-undo')
    };

    refs.title.textContent = extracted.title || 'Documento';
    refs.sourceTag.textContent = extracted.fromSelection ? 'Selección' : 'Artículo';
    refs.content.appendChild(extracted.fragment);

    if (collapseSpace(refs.content.textContent).length === 0 && !refs.content.querySelector('img, math')) {
      const note = document.createElement('div');
      note.className = 'lf-empty';
      note.textContent = 'No se encontró contenido legible. Selecciona el texto que deseas leer antes de pulsar Alt+L.';
      refs.content.appendChild(note);
    }

    const plainText = collapseSpace(refs.content.textContent);
    const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
    const minutes = Math.max(1, Math.round(words / Math.max(120, settings.wpm)));
    if (words > 0) {
      const w = document.createElement('span');
      w.textContent = words.toLocaleString('es-ES') + (words === 1 ? ' palabra' : ' palabras');
      const m = document.createElement('span');
      m.textContent = minutes + ' min estimados';
      refs.meta.appendChild(w);
      refs.meta.appendChild(m);
    }

    document.documentElement.appendChild(host);

    const savedHighlights = extracted.fromSelection ? [] : loadPageHighlights(storage);

    const r = {
      open: true, host: host, shadow: shadow, refs: refs, lock: lock,
      docTitle: extracted.title || 'Documento',
      totalWords: words,
      fromSelection: !!extracted.fromSelection,
      dir: extracted.dir === 'rtl' ? 'rtl' : 'ltr',
      highlights: savedHighlights,
      searchMatches: [], searchIndex: -1,
      searchOpen: false, tocOpen: false, notesOpen: false, settingsOpen: false,
      ttsActive: false, ttsToken: 0,
      activeTab: 'quick',
      lines: [], totalLines: 0, currentLine: 0, lineProgress: 0,
      punctMeasured: false,
      paperY: 0, targetPaperY: 0,
      lampX: Math.max(0, window.innerWidth / 2),
      lampPower: settings.lampOn ? 1 : 0,
      targetLampPower: settings.lampOn ? 1 : 0,
      lampGain: settings.lampIntensity / 100,
      pointerX: null, pointerActive: false,
      // Siempre abrir en pausa para que el texto no se escape al abrir en modo Barrido
      playing: false,
      finished: false, pauseCooldown: 0,
      lastTs: 0, raf: 0,
      metrics: {
        vw: window.innerWidth, vh: window.innerHeight,
        clipTop: 58, clipLeft: 0, colW: 0, railY: 0, railLeft: 0, railRight: 0,
        focusY: 0, focusInClip: 0, lineH: 35, centerX: window.innerWidth / 2
      },
      hideTimer: 0, toastTimer: 0, relayoutFrame: 0, resizeDebounce: 0,
      ro: null, audio: null, lastClickAt: 0, blocks: [],
      lastPercent: -1, _lastLampX: null, _lastLampPower: null, _lastPaperY: null, _lastWheelRot: null,
      lastOptics: null,
      disposed: false
    };

    reader = r;
    readerEverOpened = true;
    diag.altL.toggles += 1;
    if (launcherHost) launcherHost.style.setProperty('display', 'none', 'important');

    if (r.highlights.length) restoreHighlightsInDOM(refs.content, r.highlights);

    applyAllModules(r, false);
    if (settings.bionicMode) applyBionicReading(r, true);
    bindReaderEvents(r);
    renderBlockedHostsUI(r);

    refs.content.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) {
        img.addEventListener('load', function () { scheduleRelayout(r); }, { once: true });
        img.addEventListener('error', function () { scheduleRelayout(r); }, { once: true });
      }
    });
    if (refs.content.querySelector('img')) scheduleRelayout(r);

    relayout(r, true);

    if (!r.fromSelection && r.totalLines > 3) {
      const saved = loadPageProgress(r.docTitle);
      if (saved && saved.line > 0 && saved.line < r.totalLines) {
        r.currentLine = saved.line;
        r.targetPaperY = paperTargetForLine(r, r.currentLine);
        r.paperY = r.targetPaperY;
        applyPaperPosition(r, true);
        applyAttenuation(r);
        showToast(r, 'Retomado en línea ' + (r.currentLine + 1));
      }
    }

    updateProgressUI(r);
    updateLampUI(r);
    updatePlayUI(r);
    updateTtsUI(r);
    updateNotesBadge(r);
    syncSettingsControls(r);
    showBar(r);

    if (typeof ResizeObserver !== 'undefined') {
      r.ro = new ResizeObserver(function () {
        if (!reader || reader !== r || r.disposed) return;
        if (r.resizeDebounce) window.clearTimeout(r.resizeDebounce);
        r.resizeDebounce = window.setTimeout(function () {
          r.resizeDebounce = 0;
          if (reader === r && r.open) relayout(r, false);
        }, 65);
      });
      try { r.ro.observe(host); } catch (_) { /* nada */ }
    }
    wakeAnimation(r);
    try { host.focus({ preventScroll: true }); } catch (_) { /* nada */ }
  }

  function closeReader() {
    const r = reader;
    if (!r) return;
    stopTts(r, true);
    savePageProgress(r);
    if (document.fullscreenElement === r.host && document.exitFullscreen) {
      try { document.exitFullscreen().catch(function () {}); } catch (_) { /* nada */ }
    }
    r.open = false;
    r.disposed = true;
    reader = null;
    diag.altL.toggles += 1;

    if (r.raf) window.cancelAnimationFrame(r.raf);
    if (r.relayoutFrame) window.cancelAnimationFrame(r.relayoutFrame);
    if (r.resizeDebounce) window.clearTimeout(r.resizeDebounce);
    if (r.hideTimer) window.clearTimeout(r.hideTimer);
    if (r.toastTimer) window.clearTimeout(r.toastTimer);
    if (r.ro) { try { r.ro.disconnect(); } catch (_) { /* nada */ } }
    if (r.audio) { try { r.audio.close().catch(function () {}); } catch (_) { /* nada */ } r.audio = null; }

    const html = document.documentElement;
    const body = document.body;
    const lock = r.lock;
    function restoreStyle(el, prop, value, priority) {
      if (!el) return;
      if (value) el.style.setProperty(prop, value, priority || '');
      else el.style.removeProperty(prop);
    }
    restoreStyle(html, 'overflow', lock.htmlOverflow, lock.htmlOverflowPriority);
    if (body) {
      restoreStyle(body, 'overflow', lock.bodyOverflow, lock.bodyOverflowPriority);
      restoreStyle(body, 'padding-right', lock.bodyPaddingRight, lock.bodyPaddingRightPriority);
    }

    if (r.host && r.host.parentNode) r.host.parentNode.removeChild(r.host);
    try { window.scrollTo({ left: lock.scrollX, top: lock.scrollY, behavior: 'instant' }); }
    catch (_) { window.scrollTo(lock.scrollX, lock.scrollY); }
    if (lock.active && lock.active.isConnected && typeof lock.active.focus === 'function') {
      try { lock.active.focus({ preventScroll: true }); } catch (_) { /* nada */ }
    }

    saveSettingsNow();
    syncLauncherVisibility();
  }

  let lastToggleAt = 0;

  function toggleReader(forceFromMenu) {
    const now = performance.now();
    if (now - lastToggleAt < 280) return;
    lastToggleAt = now;
    altLKeyDownAt = now;
    if (reader) { closeReader(); return; }
    if (!forceFromMenu && isHostBlocked()) return;
    if (document.readyState === 'loading' || !document.documentElement) {
      if (pendingOpen) return;
      pendingOpen = true;
      document.addEventListener('DOMContentLoaded', function () {
        pendingOpen = false;
        if (!reader) safeOpen();
      }, { once: true });
      return;
    }
    safeOpen();
  }

  function safeOpen() {
    try { openReader(); }
    catch (err) {
      diag.lastError = err && err.stack ? String(err.stack).split('\n').slice(0, 6).join('\n') : String(err);
      try { if (reader) closeReader(); } catch (_) { /* nada */ }
      if (!diag.panel) openDiagPanel(); else refreshDiagPanel();
    }
  }

  function scheduleRelayout(r) {
    if (!r || reader !== r || r.relayoutFrame) return;
    r.relayoutFrame = window.requestAnimationFrame(function () {
      r.relayoutFrame = 0;
      if (reader !== r || !r.open) return;
      relayout(r, false);
    });
  }

  function updateOpticsPreview(r, optics) {
    if (!r || !r.refs || !r.refs.opticsBeam || !optics) return;
    const lc = optics.lightColor;
    const isRtl = optics.isRtl;
    const leadShift = (settings.parafovealBias / 100) * 20 * (isRtl ? -1 : 1);
    const soft = 35 + (settings.beamSoftness / 100) * 35;
    const alpha = clamp((settings.lampIntensity / 100) * 0.48, 0.14, 0.65);
    const cx = 50 + leadShift;
    r.refs.opticsBeam.style.background =
      'radial-gradient(ellipse ' + Math.round(soft) + '% 78% at ' + cx.toFixed(1) + '% 88%, ' +
      'rgb(' + lc.rgb + ' / ' + alpha.toFixed(2) + ') 0%, ' +
      'rgb(' + lc.glowRgb + ' / ' + (alpha * 0.45).toFixed(2) + ') 46%, transparent 92%)';
    r.refs.opticsKelvin.textContent = lc.kelvin + 'K · ' + settings.lampIntensity + '%';
    r.refs.opticsDir.textContent = isRtl ? '← RTL (auto)' : 'LTR →';
  }

  function applyAllModules(r, shouldRelayout) {
    const root = r.refs.root;
    const paper = PAPER_MODULES[settings.paperTone] || PAPER_MODULES.white_dark;
    const hw = HARDWARE_MODULES[settings.hardwareMaterial] || HARDWARE_MODULES.steel;
    const isRtl = r.dir === 'rtl';

    root.dataset.mode = settings.sweepMode;
    root.dataset.rail = settings.railStyle;
    root.dataset.lamp = settings.lampOn ? 'on' : 'off';
    root.dataset.lightStage = paper.isLightStage ? 'true' : 'false';
    root.dataset.darkPaper = paper.isDarkPaper ? 'true' : 'false';
    root.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
    root.dataset.layout = settings.pageLayout || 'sheet';
    root.dataset.dir = isRtl ? 'rtl' : 'ltr';

    root.style.setProperty('--stage-bg', paper.stageBg);
    root.style.setProperty('--paper', paper.paper);
    root.style.setProperty('--ink', paper.ink);
    root.style.setProperty('--ink-soft', paper.inkSoft);
    root.style.setProperty('--rule', paper.rule);
    root.style.setProperty('--link', paper.link);
    root.style.setProperty('--code-bg', paper.codeBg);
    root.style.setProperty('--hl-bg', paper.hlBg);
    root.style.setProperty('--paper-edge', paper.paperEdge);
    root.style.setProperty('--paper-shade', paper.paperShade);
    root.style.setProperty('--img-filter', paper.imgFilter);
    root.style.setProperty('--vig-rgb', paper.vigRgb);

    const optics = computeOptics(settings, paper, isRtl);
    r.lastOptics = optics;
    Object.keys(optics.vars).forEach(function (k) {
      root.style.setProperty(k, optics.vars[k]);
    });

    const pTex = getPaperTextureUrl(settings.paperTexture, paper.isDarkPaper);
    root.style.setProperty('--paper-tex', pTex ? 'url("' + pTex + '")' : 'none');
    root.style.setProperty('--tex-opacity', (settings.textureStrength / 100).toFixed(2));

    root.style.setProperty('--accent', hw.accent);
    root.style.setProperty('--accent-bright', hw.accentBright);
    root.style.setProperty('--ui-line', hw.uiLine);
    root.style.setProperty('--bar-grad', hw.barGrad);
    root.style.setProperty('--stop-grad', hw.stopGrad);
    root.style.setProperty('--body-grad', hw.bodyGrad);
    root.style.setProperty('--wheel-rim', hw.wheelRim);
    root.style.setProperty('--wheel-tooth-a', hw.wheelToothA);
    root.style.setProperty('--wheel-tooth-b', hw.wheelToothB);
    root.style.setProperty('--wheel-hub', hw.wheelHub);
    root.style.setProperty('--lever-grad', hw.leverGrad);
    root.style.setProperty('--knob-grad', hw.knobGrad);
    root.style.setProperty('--rivet-color', hw.rivetColor);
    root.style.setProperty('--ruler-color', hw.rulerColor);
    const mTex = getMetalTextureUrl(hw.texKind);
    root.style.setProperty('--metal-tex', mTex ? 'url("' + mTex + '")' : 'none');

    const effectiveLeading = settings.railStyle === 'classic_carriage'
      ? Math.max(Number(settings.lineHeight) || 1.85, 2.05)
      : settings.lineHeight;
    root.style.setProperty('--reading-font', FONT_STACKS[settings.fontFamily] || FONT_STACKS.sans);
    root.style.setProperty('--font-size', settings.fontSize + 'px');
    root.style.setProperty('--leading', String(effectiveLeading));
    root.style.setProperty('--letter-spacing', settings.letterSpacing + 'em');
    root.style.setProperty('--word-spacing', settings.wordSpacing + 'em');
    root.style.setProperty('--para-spacing', settings.paragraphSpacing + 'em');
    root.style.setProperty('--sheet-w', String(settings.sheetWidth));
    root.style.setProperty('--band-lines', String(settings.bandLines));
    root.style.setProperty('--lamp-gain', String(settings.lampIntensity / 100));
    root.style.setProperty('--lamp-radius', String(settings.lampRadius));

    updateOpticsPreview(r, optics);

    r.lampGain = settings.lampIntensity / 100;
    r._lastLampPower = null;
    applyLampPower(r);
    if (shouldRelayout) relayout(r, false);
  }

  function relayout(r, isInitial) {
    if (!r || reader !== r || !r.open) return;
    const refs = r.refs;
    const vw = Math.max(1, r.host.clientWidth || window.innerWidth || 1);
    const vh = Math.max(1, r.host.clientHeight || window.innerHeight || 1);
    const previousLine = r.currentLine;
    const previousProgress = r.lineProgress;

    const clipRect = refs.clip.getBoundingClientRect();
    const trackRect = refs.track.getBoundingClientRect();
    const railY = clamp(vh * settings.railY / 100, Math.min(140, vh * 0.45), vh - 54);
    const lineHeightPx = parseFloat(window.getComputedStyle(refs.content).lineHeight) || (settings.fontSize * settings.lineHeight);

    const m = r.metrics;
    m.vw = vw; m.vh = vh;
    m.clipTop = clipRect.top; m.clipLeft = clipRect.left; m.colW = clipRect.width;
    const sheetPx = settings.pageLayout === 'infinite' ? trackRect.width : clipRect.width;
    const railPx = settings.pageLayout === 'infinite'
      ? Math.max(320, vw - 44)
      : Math.min(vw - 32, clipRect.width + 58);

    m.railY = railY;
    m.railLeft = (vw - railPx) / 2;
    m.railRight = m.railLeft + railPx;
    m.centerX = vw / 2; m.lineH = lineHeightPx;
    m.focusY = settings.railStyle === 'classic_carriage' ? (railY - lineHeightPx * 0.50) : railY;
    m.focusInClip = m.focusY - clipRect.top;

    refs.root.style.setProperty('--lamp-y', Math.round(railY) + 'px');
    refs.root.style.setProperty('--focus-y', Math.round(m.focusY) + 'px');
    refs.root.style.setProperty('--clip-left', Math.round(m.clipLeft) + 'px');
    refs.root.style.setProperty('--clip-top', Math.round(m.clipTop) + 'px');
    refs.root.style.setProperty('--sheet-px', Math.round(sheetPx) + 'px');
    refs.root.style.setProperty('--rail-px', Math.round(railPx) + 'px');
    refs.root.style.setProperty('--line-h', lineHeightPx.toFixed(2) + 'px');

    measureLines(r, trackRect, clipRect, lineHeightPx);

    const total = r.lines.length;
    r.totalLines = total;
    if (total === 0) {
      r.currentLine = 0; r.lineProgress = 0; r.targetPaperY = 0;
      if (isInitial) r.paperY = 0;
    } else {
      const idx = isInitial ? 0 : clamp(previousLine, 0, total - 1);
      r.currentLine = idx;
      r.lineProgress = isInitial ? 0 : clamp(previousProgress, 0, 1);
      if (idx >= total - 1 && r.finished) r.lineProgress = 1;
      r.targetPaperY = paperTargetForLine(r, idx);
      if (isInitial) r.paperY = r.targetPaperY;
    }

    if (isInitial) r.lampX = initialLampX(r);
    else if (settings.sweepMode !== 'sweep' && settings.sweepMode !== 'pointer') r.lampX = m.centerX;
    else r.lampX = clamp(r.lampX, m.railLeft + 14, m.railRight - 14);

    r._lastLampX = null;
    applyLampPosition(r);
    applyPaperPosition(r, true);
    applyAttenuation(r);
    updatePlayUI(r);
    wakeAnimation(r);
  }

  function sweepLineX(r, line, progress) {
    const p = clamp(progress, 0, 1);
    const localX = r.dir === 'rtl'
      ? (line.x2 - (line.x2 - line.x1) * p)
      : (line.x1 + (line.x2 - line.x1) * p);
    return clamp(r.metrics.clipLeft + localX, r.metrics.railLeft + 16, r.metrics.railRight - 16);
  }

  function initialLampX(r) {
    const m = r.metrics;
    if (settings.sweepMode === 'pointer' && r.pointerActive && r.pointerX != null) {
      return clamp(r.pointerX, m.railLeft + 16, m.railRight - 16);
    }
    if (settings.sweepMode === 'sweep' && r.lines.length) {
      const line = r.lines[r.currentLine];
      if (line) return sweepLineX(r, line, r.lineProgress);
    }
    return m.centerX;
  }

  /* ------------------------------------------------------------------ *
   *  MEDICIÓN OPTIMIZADA DE LÍNEAS (Range reutilizado + pausas bajo demanda)
   * ------------------------------------------------------------------ */

  function measureLines(r, trackRect, clipRect, lineHeightPx) {
    const content = r.refs.content;
    const fragments = [];
    const punctMarks = [];
    const needPunct = settings.humanPauses && isAutoMode(settings.sweepMode);
    r.punctMeasured = needPunct;
    const punctRe = /[.!?…]+|[,;:—–،؛؟]/g;

    const sharedRange = document.createRange();
    const punctRange = needPunct ? document.createRange() : null;

    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !/\S/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let textNode;
    while ((textNode = walker.nextNode())) {
      const parent = textNode.parentElement;
      if (!parent || parent.closest('script, style, noscript, template')) continue;
      sharedRange.selectNodeContents(textNode);
      const rawRects = sharedRange.getClientRects();
      const rects = [];
      for (let ri = 0; ri < rawRects.length; ri++) {
        if (rawRects[ri].width > 0.6 && rawRects[ri].height > 0.6) rects.push(rawRects[ri]);
      }
      if (!rects.length) continue;

      const cleanText = collapseSpace(textNode.nodeValue);
      const cleanLen = cleanText.length;
      if (!cleanLen) continue;
      let totalWidth = 0;
      for (let ri = 0; ri < rects.length; ri++) totalWidth += rects[ri].width;
      if (totalWidth <= 0) totalWidth = 1;

      let block = parent;
      while (block && block !== content && block.parentElement !== content) block = block.parentElement;
      if (!block || block === content || block.parentElement !== content) block = null;

      if (needPunct && punctRange) {
        const rawVal = textNode.nodeValue;
        punctRe.lastIndex = 0;
        let pm;
        while ((pm = punctRe.exec(rawVal)) !== null) {
          const ch = pm[0];
          const idxEnd = pm.index + ch.length;
          if (ch === '.' && pm.index > 0 && idxEnd < rawVal.length && /\d/.test(rawVal[pm.index - 1]) && /\d/.test(rawVal[idxEnd])) continue;
          try {
            punctRange.setStart(textNode, pm.index);
            punctRange.setEnd(textNode, Math.min(rawVal.length, idxEnd));
            const pRect = punctRange.getBoundingClientRect();
            if (pRect && pRect.height > 0.5) {
              const isPeriod = /[.!?…؟]/.test(ch);
              const isColon = ch === ':' || ch === ';' || ch === '؛';
              punctMarks.push({
                center: (pRect.top - trackRect.top) + pRect.height / 2,
                x: (r.dir === 'rtl' ? pRect.left : pRect.right) - clipRect.left,
                dur: isPeriod ? 0.42 : (isColon ? 0.28 : 0.20)
              });
            }
          } catch (_) { /* ignorar rango inválido */ }
        }
      }

      const endsSentence = /[.!?…:؟]$/.test(cleanText);
      for (let rIdx = 0; rIdx < rects.length; rIdx++) {
        const rect = rects[rIdx];
        const rawTop = rect.top - trackRect.top;
        const rawLeft = rect.left - clipRect.left;
        const rawRight = rect.right - clipRect.left;
        const share = (rect.width / totalWidth) * cleanLen;
        const subLines = rect.height > lineHeightPx * 1.55 ? Math.max(1, Math.round(rect.height / lineHeightPx)) : 1;
        for (let s = 0; s < subLines; s++) {
          const partHeight = rect.height / subLines;
          const top = rawTop + s * partHeight;
          fragments.push({
            top: top, bottom: top + partHeight, center: top + partHeight / 2,
            left: rawLeft, right: rawRight, chars: Math.max(1, share / subLines),
            block: block, pauseEnd: endsSentence && rIdx === rects.length - 1 && s === subLines - 1
          });
        }
      }
    }

    fragments.sort(function (a, b) {
      if (Math.abs(a.center - b.center) > 0.5) return a.center - b.center;
      return a.left - b.left;
    });

    const tolerance = Math.max(5, lineHeightPx * 0.5);
    const clusters = [];
    for (let i = 0; i < fragments.length; i++) {
      const f = fragments[i];
      let target = null;
      for (let c = clusters.length - 1; c >= 0; c--) {
        const cluster = clusters[c];
        if (f.center - cluster.bottom > tolerance * 2) break;
        if (Math.abs(f.center - cluster.center) <= tolerance) { target = cluster; break; }
      }
      if (!target) {
        target = {
          centerSum: 0, weight: 0, top: f.top, bottom: f.bottom, center: f.center,
          left: f.left, right: f.right, chars: 0, blocks: new Set(), pauseEnd: false
        };
        clusters.push(target);
      }
      const w = Math.max(1, f.chars);
      target.centerSum += f.center * w;
      target.weight += w;
      target.center = target.centerSum / target.weight;
      target.top = Math.min(target.top, f.top);
      target.bottom = Math.max(target.bottom, f.bottom);
      target.left = Math.min(target.left, f.left);
      target.right = Math.max(target.right, f.right);
      target.chars += f.chars;
      if (f.pauseEnd) target.pauseEnd = true;
      if (f.block) target.blocks.add(f.block);
    }

    clusters.sort(function (a, b) { return a.center - b.center; });

    r.lines = clusters.map(function (cluster, index) {
      const span = Math.max(1, cluster.right - cluster.left);
      const stops = [];
      for (let p = 0; p < punctMarks.length; p++) {
        const mk = punctMarks[p];
        if (Math.abs(mk.center - cluster.center) <= tolerance) {
          const frac = r.dir === 'rtl'
            ? clamp((cluster.right - mk.x) / span, 0.03, 0.99)
            : clamp((mk.x - cluster.left) / span, 0.03, 0.99);
          stops.push({ p: frac, dur: mk.dur });
        }
      }
      stops.sort(function (a, b) { return a.p - b.p; });
      const merged = [];
      for (let i = 0; i < stops.length; i++) {
        if (merged.length && stops[i].p - merged[merged.length - 1].p < 0.035) {
          merged[merged.length - 1].dur = Math.max(merged[merged.length - 1].dur, stops[i].dur);
          merged[merged.length - 1].p = stops[i].p;
        } else {
          merged.push(stops[i]);
        }
      }
      const lineExtraPause = merged.reduce(function (acc, s) { return acc + s.dur; }, 0);
      return {
        index: index, centerY: cluster.center, top: cluster.top, bottom: cluster.bottom,
        x1: cluster.left, x2: cluster.right, chars: Math.max(6, Math.round(cluster.chars)),
        pauses: merged, extraPause: lineExtraPause,
        pauseEnd: cluster.pauseEnd || (merged.length > 0 && merged[merged.length - 1].p > 0.92 && merged[merged.length - 1].dur >= 0.35),
        block: cluster.blocks.size ? Array.from(cluster.blocks)[0] : null
      };
    });

    const blockRanges = new Map();
    r.lines.forEach(function (line) {
      if (!line.block) return;
      const range = blockRanges.get(line.block);
      if (!range) blockRanges.set(line.block, { min: line.index, max: line.index });
      else range.max = Math.max(range.max, line.index);
    });
    r.blocks = [];
    Array.from(content.children).forEach(function (el) {
      el.classList.remove('lf-read', 'lf-far', 'lf-active-block');
      const range = blockRanges.get(el);
      r.blocks.push({ el: el, min: range ? range.min : -1, max: range ? range.max : -1 });
    });
  }

  function paperTargetForLine(r, index) {
    const line = r.lines[index];
    return line ? line.centerY - r.metrics.focusInClip : 0;
  }

  /* ------------------------------------------------------------------ *
   *  NAVEGACIÓN, PRESETS Y BUCLE BAJO DEMANDA
   * ------------------------------------------------------------------ */

  function setActiveLine(r, index, opts) {
    if (!r || reader !== r || !r.lines.length) return;
    const total = r.lines.length;
    const next = clamp(Math.round(index), 0, total - 1);
    const resetProgress = !opts || opts.resetProgress !== false;
    const changed = next !== r.currentLine;
    r.currentLine = next;
    if (resetProgress) {
      r.lineProgress = 0; r.pauseCooldown = 0;
      if (next < total - 1) r.finished = false;
    }
    r.targetPaperY = paperTargetForLine(r, next);
    applyAttenuation(r);
    updateProgressUI(r);
    if (changed && opts && opts.sound) playClick(r, 0.8);
    wakeAnimation(r);
  }

  function stepParagraph(r, dir) {
    const activeBlocks = r.blocks.filter(function (b) { return b.min >= 0; });
    if (!activeBlocks.length) { stepLine(r, dir, true); return; }
    let curIdx = activeBlocks.findIndex(function (b) { return r.currentLine >= b.min && r.currentLine <= b.max; });
    if (curIdx === -1) curIdx = 0;
    const nextBlock = activeBlocks[clamp(curIdx + (dir > 0 ? 1 : -1), 0, activeBlocks.length - 1)];
    setActiveLine(r, Math.round((nextBlock.min + nextBlock.max) / 2), { resetProgress: true, sound: true });
  }

  function stepLine(r, delta, forceLine) {
    if (!r || reader !== r || !r.lines.length) return;
    if (!forceLine && settings.sweepMode === 'paragraph') { stepParagraph(r, delta); return; }
    const total = r.lines.length;
    const next = clamp(r.currentLine + delta, 0, total - 1);
    if (next === r.currentLine) { if (delta > 0 && r.currentLine === total - 1) r.finished = false; return; }
    if (r.finished) r.finished = false;
    setActiveLine(r, next, { resetProgress: true, sound: true });
  }

  function jumpToNearestLineAtClientY(r, clientY) {
    if (!r || !r.lines.length) return;
    const yInTrack = clientY - r.refs.track.getBoundingClientRect().top;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < r.lines.length; i++) {
      const d = Math.abs(r.lines[i].centerY - yInTrack);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    }
    setActiveLine(r, bestIdx, { resetProgress: true, sound: true });
  }

  function toggleLamp(r) {
    if (!r || reader !== r) return;
    settings.lampOn = !settings.lampOn;
    r.targetLampPower = settings.lampOn ? 1 : 0;
    r.refs.root.dataset.lamp = settings.lampOn ? 'on' : 'off';
    saveSettings();
    updateLampUI(r);
    applyAttenuation(r);
    showToast(r, settings.lampOn ? 'Modo Enfoque activado' : 'Hoja completa (luz de sala)');
    wakeAnimation(r);
  }

  function togglePlaying(r) {
    if (!r || reader !== r || !r.lines.length) return;
    if (r.ttsActive) stopTts(r, true);
    if (!isAutoMode(settings.sweepMode)) {
      settings.sweepMode = 'sweep';
      r.refs.root.dataset.mode = settings.sweepMode;
      r.playing = true; r.finished = false; r.lineProgress = 0;
      if (settings.humanPauses && !r.punctMeasured) relayout(r, false);
      saveSettings(); syncSettingsControls(r); applyAttenuation(r);
      showToast(r, 'Barrido rítmico iniciado');
    } else if (r.playing) {
      r.playing = false;
      showToast(r, 'Lectura en pausa');
    } else {
      if (r.finished) { r.finished = false; r.lineProgress = 0; }
      r.playing = true;
      showToast(r, 'Lectura reanudada');
    }
    updatePlayUI(r);
    updateProgressUI(r);
    wakeAnimation(r);
  }

  function nudgeWpm(r, delta) {
    if (!r) return;
    settings.wpm = clamp(settings.wpm + delta, LIMITS.wpm[0], LIMITS.wpm[1]);
    saveSettings();
    syncSettingsControls(r);
    updateProgressUI(r);
    showToast(r, 'Velocidad: ' + settings.wpm + ' ppm');
  }

  function nudgeFontSize(r, delta) {
    if (!r) return;
    settings.fontSize = clamp(settings.fontSize + delta, LIMITS.fontSize[0], LIMITS.fontSize[1]);
    applyAllModules(r, true);
    syncSettingsControls(r);
    saveSettings();
  }

  let lastPresetSnapshot = null;

  function undoLastPreset(r) {
    if (!lastPresetSnapshot) return;
    Object.assign(settings, lastPresetSnapshot);
    lastPresetSnapshot = null;
    saveSettings();
    if (!r) return;
    r.targetLampPower = settings.lampOn ? 1 : 0;
    applyAllModules(r, true);
    syncSettingsControls(r);
    updateLampUI(r);
    updatePlayUI(r);
    showToast(r, 'Ambiente anterior restaurado');
  }

  function applyPreset(r, key) {
    const resolved = resolvePresetKey(key);
    const preset = resolved ? PRESETS[resolved] : null;
    if (!preset) return;
    const prev = {};
    Object.keys(preset.patch).forEach(function (k) { prev[k] = settings[k]; });
    lastPresetSnapshot = prev;
    Object.assign(settings, preset.patch);
    saveSettings();
    if (!r) return;
    r.targetLampPower = settings.lampOn ? 1 : 0;
    r.playing = false;
    r.finished = false; r.lineProgress = 0;
    applyAllModules(r, true);
    syncSettingsControls(r);
    updateLampUI(r);
    updatePlayUI(r);
    showToast(r, 'Ambiente: ' + preset.label, {
      undo: function () { undoLastPreset(r); }
    });
  }

  function applyCircadianNow(r) {
    const hour = new Date().getHours();
    const key = resolveCircadianPresetKey(hour);
    applyPreset(r, key);
    if (r) {
      const label = PRESETS[key] ? PRESETS[key].label : key;
      showToast(r, 'Automático (' + hour + 'h): ' + label, {
        undo: function () { undoLastPreset(r); }
      });
    }
  }

  function applyWcagSpacing(r) {
    Object.assign(settings, WCAG_SPACING_PATCH);
    saveSettings();
    if (!r) return;
    applyAllModules(r, true);
    syncSettingsControls(r);
    showToast(r, 'Espaciado accesible WCAG 2.1 AA aplicado');
  }

  function resetSettings(r) {
    const keepBlocked = Array.isArray(settings.blockedHosts) ? settings.blockedHosts.slice() : [];
    settings = sanitizeSettings(Object.assign({}, DEFAULTS, { blockedHosts: keepBlocked }));
    saveSettings();
    stopTts(r, true);
    r.playing = false;
    r.finished = false; r.lineProgress = 0;
    r.targetLampPower = settings.lampOn ? 1 : 0;
    applyBionicReading(r, settings.bionicMode);
    applyAllModules(r, true);
    syncSettingsControls(r);
    updateLampUI(r);
    updatePlayUI(r);
    showBar(r);
    showToast(r, 'Valores restablecidos');
  }

  function wakeAnimation(r) {
    if (!r || reader !== r || !r.open || r.disposed || r.raf) return;
    r.lastTs = 0;
    r.raf = window.requestAnimationFrame(function (ts) { frame(r, ts); });
  }

  function frame(r, ts) {
    r.raf = 0;
    if (reader !== r || !r.open || r.disposed) return;
    const dt = r.lastTs ? Math.min(0.05, Math.max(0, (ts - r.lastTs) / 1000)) : 0.016;
    r.lastTs = ts;

    let keepGoing = false;

    if (r.playing && r.lines.length && isAutoMode(settings.sweepMode)) {
      keepGoing = true;
      if (r.pauseCooldown > 0) {
        r.pauseCooldown = Math.max(0, r.pauseCooldown - dt);
      } else {
        let line = r.lines[r.currentLine];
        if (line) {
          const charsPerSecond = Math.max(1, settings.wpm * 5 / 60);
          const paceScale = clamp(230 / Math.max(100, settings.wpm), 0.55, 1.45);
          let remaining = dt * charsPerSecond;
          let guard = 0;
          while (remaining > 0 && r.playing && guard < 6) {
            guard += 1;
            const prevProg = r.lineProgress;
            const charsNeeded = line.chars * Math.max(0, 1 - prevProg);
            if (remaining < charsNeeded) {
              const nextProg = prevProg + remaining / line.chars;
              let hitStop = null;
              if (settings.humanPauses && line.pauses && line.pauses.length) {
                for (let s = 0; s < line.pauses.length; s++) {
                  const st = line.pauses[s];
                  if (st.p > prevProg + 0.001 && st.p <= nextProg) { hitStop = st; break; }
                }
              }
              if (hitStop) {
                r.lineProgress = hitStop.p;
                r.pauseCooldown = hitStop.dur * paceScale;
                remaining = 0;
              } else {
                r.lineProgress = nextProg;
                remaining = 0;
              }
            } else {
              let tailStop = null;
              if (settings.humanPauses && line.pauses && line.pauses.length) {
                for (let s = 0; s < line.pauses.length; s++) {
                  const st = line.pauses[s];
                  if (st.p > prevProg + 0.001 && st.p < 0.96) { tailStop = st; break; }
                }
              }
              if (tailStop) {
                r.lineProgress = tailStop.p;
                r.pauseCooldown = tailStop.dur * paceScale;
                remaining = 0;
                break;
              }
              remaining -= charsNeeded;
              const prevBlock = line.block;
              const hadPunct = line.pauseEnd;
              if (r.currentLine < r.lines.length - 1) {
                r.currentLine += 1; r.lineProgress = 0;
                line = r.lines[r.currentLine];
                r.targetPaperY = paperTargetForLine(r, r.currentLine);
                applyAttenuation(r); updateProgressUI(r);
                if (settings.clickSound) playClick(r, 0.5);
                if (settings.humanPauses) {
                  if (line.block !== prevBlock) {
                    const prevBlk = r.blocks.find(function (b) { return b.el === prevBlock; });
                    const prevText = prevBlk && prevBlk.el ? collapseSpace(prevBlk.el.textContent || '') : '';
                    const endChar = prevText ? prevText.slice(-1) : '';
                    const prevLines = prevBlk && prevBlk.max >= prevBlk.min ? (prevBlk.max - prevBlk.min + 1) : 1;
                    r.pauseCooldown = computeAdaptiveBlockPause({
                      tag: prevBlk && prevBlk.el ? prevBlk.el.tagName : 'P',
                      lines: prevLines,
                      endPunct: endChar
                    }, paceScale, settings.pauseStyle);
                    break;
                  }
                  if (hadPunct) { r.pauseCooldown = 0.34 * paceScale; break; }
                }
              } else {
                r.lineProgress = 1; r.finished = true; r.playing = false; remaining = 0;
                updatePlayUI(r); updateProgressUI(r); showToast(r, 'Fin del documento');
              }
            }
          }
        }
      }
    }

    let targetX;
    if (settings.sweepMode === 'pointer' && r.pointerActive && r.pointerX != null) {
      targetX = clamp(r.pointerX, r.metrics.railLeft + 16, r.metrics.railRight - 16);
    } else if (settings.sweepMode === 'sweep' && r.lines[r.currentLine]) {
      targetX = sweepLineX(r, r.lines[r.currentLine], r.lineProgress);
    } else {
      targetX = r.metrics.centerX;
    }

    const snap = !!settings.reducedMotion;
    const xEase = snap ? 1 : (1 - Math.exp(-dt * (settings.sweepMode === 'sweep' ? 18 : 12)));
    const dx = targetX - r.lampX;
    if (Math.abs(dx) < 0.08 || snap) r.lampX = targetX;
    else { r.lampX += dx * xEase; keepGoing = true; }

    const yEase = snap ? 1 : (1 - Math.exp(-dt * 10.5));
    const dy = r.targetPaperY - r.paperY;
    if (Math.abs(dy) < 0.14 || snap) r.paperY = r.targetPaperY;
    else { r.paperY += dy * yEase; keepGoing = true; }

    const pEase = snap ? 1 : (1 - Math.exp(-dt * 7.0));
    const dp = r.targetLampPower - r.lampPower;
    if (Math.abs(dp) < 0.004 || snap) r.lampPower = r.targetLampPower;
    else { r.lampPower += dp * pEase; keepGoing = true; }

    applyLampPosition(r);
    applyLampPower(r);
    applyPaperPosition(r, false);

    if (r.playing && r.lines.length && isAutoMode(settings.sweepMode)) {
      r._progressTick = (r._progressTick || 0) + 1;
      if (r._progressTick % 6 === 0) updateProgressUI(r);
    }
    if (keepGoing) r.raf = window.requestAnimationFrame(function (nextTs) { frame(r, nextTs); });
  }

  function applyKineticWheel(r) {
    if (settings.reducedMotion) return;
    const rot = Math.round((r.lampX * 1.15 + r.paperY * 0.55) * 10) / 10;
    if (r._lastWheelRot === rot) return;
    r._lastWheelRot = rot;
    r.refs.root.style.setProperty('--wheel-rot', rot + 'deg');
  }

  function applyLampPosition(r) {
    const val = Math.round(r.lampX * 100) / 100;
    if (r._lastLampX === val) return;
    r._lastLampX = val;
    r.refs.root.style.setProperty('--lamp-x', val.toFixed(2) + 'px');
    applyKineticWheel(r);
  }

  function applyLampPower(r) {
    const val = Math.round(r.lampPower * 1000) / 1000;
    if (r._lastLampPower === val) return;
    r._lastLampPower = val;
    r.refs.root.style.setProperty('--lamp-power', val.toFixed(3));
  }

  function applyPaperPosition(r, force) {
    const y = Math.round(r.paperY);
    if (!force && r._lastPaperY === y) return;
    r._lastPaperY = y;
    r.refs.track.style.transform = 'translateY(' + (-y) + 'px)';
    applyKineticWheel(r);
  }

  function applyAttenuation(r) {
    if (!r || !r.blocks) return;
    const active = r.currentLine;
    for (let i = 0; i < r.blocks.length; i++) {
      const b = r.blocks[i];
      if (!b.el || b.min < 0) continue;
      b.el.classList.toggle('lf-read', b.max < active - 1);
      b.el.classList.toggle('lf-far', b.max < active - 6 || b.min > active + 3);
      b.el.classList.toggle('lf-active-block', active >= b.min && active <= b.max);
    }
  }

  /* ------------------------------------------------------------------ *
   *  SINCRONIZACIÓN DEL DASHBOARD Y EVENTOS
   * ------------------------------------------------------------------ */

  function updateProgressUI(r) {
    if (!r || !r.refs) return;
    const total = r.totalLines;
    const current = total ? clamp(r.currentLine, 0, total - 1) : 0;
    const fraction = total ? clamp((current + clamp(r.lineProgress, 0, 1)) / total, 0, 1) : 0;
    const percent = total ? Math.round(fraction * 100) : 0;
    let timePart = '';
    if (r.totalWords > 0 && fraction < 0.99) {
      const remWords = Math.max(0, Math.round(r.totalWords * (1 - fraction)));
      const remMin = Math.max(1, Math.round(remWords / Math.max(120, settings.wpm)));
      timePart = ' · ~' + remMin + 'm';
    }
    r.refs.progressText.textContent = (total ? current + 1 : 0) + ' / ' + total + ' · ' + percent + '%' + timePart;
    r.refs.progressWrap.setAttribute('aria-valuenow', String(percent));
    if (r.lastPercent !== fraction) {
      r.lastPercent = fraction;
      const fracStr = fraction.toFixed(4);
      r.refs.progressFill.style.transform = 'scaleX(' + fracStr + ')';
      r.refs.root.style.setProperty('--read-progress', fracStr);
    }
  }

  function updateLampUI(r) {
    if (!r || !r.refs) return;
    const on = settings.lampOn;
    r.refs.lampBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    r.refs.lampBtn.classList.toggle('is-active', on);
    r.refs.lampBtn.title = on ? 'Modo Enfoque activo · Clic para Hoja completa' : 'Hoja completa · Clic para Modo Enfoque';
    r.refs.carriage.setAttribute('aria-pressed', on ? 'true' : 'false');
    r.refs.root.dataset.lamp = on ? 'on' : 'off';
    if (r.refs.lampHero) r.refs.lampHero.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (r.refs.lampHeroState) r.refs.lampHeroState.textContent = on ? 'Activo' : 'Hoja libre';
    syncLightSelect(r);
  }

  function updatePlayUI(r) {
    if (!r || !r.refs) return;
    const active = isAutoMode(settings.sweepMode) && r.playing;
    setSafeHTML(r.refs.playBtn, active ? ICONS.pause : ICONS.play);
    r.refs.playBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    r.refs.playBtn.classList.toggle('is-active', active);
  }

  function syncLightSelect(r) {
    if (!r || !r.refs) return;
    const presets = LIGHT_PRESETS.map(function (p) { return p.value; });
    r.refs.lightSelect.value = presets.indexOf(settings.lampIntensity) !== -1 ? String(settings.lampIntensity) : 'custom';
  }

  function switchDashboardTab(r, tabKey) {
    if (!r || !r.refs) return;
    r.activeTab = tabKey;
    r.refs.settings.querySelectorAll('[data-tab]').forEach(function (btn) {
      const active = btn.getAttribute('data-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    r.refs.settings.querySelectorAll('[data-panel]').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-panel') === tabKey);
    });
  }

  function syncSettingsControls(r) {
    if (!r || !r.refs) return;
    const panel = r.refs.settings;
    panel.querySelectorAll('[data-set]').forEach(function (input) {
      const key = input.getAttribute('data-set');
      if (!(key in settings)) return;
      if (input.type === 'checkbox') input.checked = !!settings[key];
      else {
        input.value = String(settings[key]);
        if (input.type === 'range') {
          const min = parseFloat(input.min);
          const max = parseFloat(input.max);
          const val = parseFloat(input.value);
          input.style.setProperty('--fill', (max > min ? clamp((val - min) / (max - min), 0, 1) * 100 : 0).toFixed(2) + '%');
        }
      }
    });

    panel.querySelectorAll('[data-choice-key]').forEach(function (btn) {
      const key = btn.getAttribute('data-choice-key');
      const val = btn.getAttribute('data-choice-val');
      btn.classList.toggle('is-active', String(settings[key]) === String(val));
    });

    panel.querySelectorAll('[data-preset]').forEach(function (btn) {
      const key = btn.getAttribute('data-preset');
      const preset = PRESETS[key];
      const active = !!(preset && preset.patch.paperTone === settings.paperTone && preset.patch.lightTemp === settings.lightTemp);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (r.refs.fontQuick) r.refs.fontQuick.textContent = settings.fontSize + ' px';
    if (r.refs.modeDesc) r.refs.modeDesc.textContent = MODE_DESCS[settings.sweepMode] || '';

    panel.querySelectorAll('output[data-out]').forEach(function (out) {
      const key = out.getAttribute('data-out');
      const val = settings[key];
      out.classList.remove('is-warn', 'is-good');
      if (key === 'fontSize') out.textContent = val + ' px';
      else if (key === 'lineHeight') out.textContent = Number(val).toFixed(2).replace('.', ',');
      else if (key === 'letterSpacing' || key === 'wordSpacing') out.textContent = Number(val).toFixed(2).replace('.', ',') + ' em';
      else if (key === 'paragraphSpacing') out.textContent = Number(val).toFixed(1).replace('.', ',') + ' em';
      else if (key === 'sheetWidth') out.textContent = val + ' ch';
      else if (key === 'railY') out.textContent = String(val).replace('.', ',') + ' %';
      else if (key === 'lampIntensity' || key === 'textureStrength' || key === 'beamSoftness') out.textContent = val + ' %';
      else if (key === 'parafovealBias') {
        const dirLabel = r.dir === 'rtl' ? 'izq. (RTL)' : 'der.';
        out.textContent = val === 0 ? 'Simétrico' : ('+' + val + '% ' + dirLabel);
      }
      else if (key === 'surroundContrast') {
        const info = describeSurroundContrast(val);
        out.textContent = info.text;
        if (info.level === 'safe') out.classList.add('is-good');
        else if (info.level === 'high') out.classList.add('is-warn');
      }
      else if (key === 'wpm') out.textContent = val + ' ppm';
      else if (key === 'ttsRate') out.textContent = Number(val).toFixed(1).replace('.', ',') + '×';
      else if (key === 'bandLines') out.textContent = val + (val === 1 ? ' línea' : ' líneas');
      else out.textContent = String(val);
    });
    syncLightSelect(r);
  }

  function setSettingsOpen(r, open) {
    if (!r || !r.refs) return;
    const want = !!open;
    if (want && r.notesOpen) setNotesOpen(r, false);
    if (r.settingsOpen === want) return;
    r.settingsOpen = want;
    r.refs.settings.classList.toggle('is-open', want);
    r.refs.settings.setAttribute('aria-hidden', want ? 'false' : 'true');
    r.refs.settingsBtn.setAttribute('aria-expanded', want ? 'true' : 'false');
    r.refs.settingsBtn.classList.toggle('is-active', want);
    if (want) {
      syncSettingsControls(r);
      renderBlockedHostsUI(r);
      showBar(r);
      if (r.hideTimer) { window.clearTimeout(r.hideTimer); r.hideTimer = 0; }
    } else {
      scheduleBarHide(r);
    }
  }

  function showToast(r, text, opts) {
    if (!r || !r.refs || !r.refs.toast) return;
    if (r.refs.toastMsg) r.refs.toastMsg.textContent = text;
    else r.refs.toast.textContent = text;
    const hasUndo = !!(opts && typeof opts.undo === 'function' && r.refs.toastUndo);
    r.refs.toast.classList.toggle('has-action', hasUndo);
    if (r.refs.toastUndo) {
      r.refs.toastUndo.hidden = !hasUndo;
      r.refs.toastUndo.onclick = hasUndo ? function () {
        opts.undo();
      } : null;
    }
    r.refs.toast.classList.add('is-visible');
    if (r.toastTimer) window.clearTimeout(r.toastTimer);
    r.toastTimer = window.setTimeout(function () {
      r.refs.toast.classList.remove('is-visible');
      r.refs.toast.classList.remove('has-action');
    }, hasUndo ? 3800 : 1850);
  }

  function showBar(r) {
    if (!r || !r.refs) return;
    r.refs.topbar.classList.remove('is-hidden');
    scheduleBarHide(r);
  }

  function scheduleBarHide(r) {
    if (!r || !r.refs) return;
    if (r.hideTimer) { window.clearTimeout(r.hideTimer); r.hideTimer = 0; }
    if (!settings.autoHideBar || r.settingsOpen || r.searchOpen || r.tocOpen || r.notesOpen) return;
    r.hideTimer = window.setTimeout(function () {
      r.hideTimer = 0;
      if (reader !== r || !r.open || !settings.autoHideBar || r.settingsOpen || r.searchOpen || r.tocOpen || r.notesOpen) return;
      if (r.refs.topbar.matches(':hover') || r.refs.settings.matches(':hover')) { scheduleBarHide(r); return; }
      r.refs.topbar.classList.add('is-hidden');
    }, 2800);
  }

  function bindReaderEvents(r) {
    const refs = r.refs;

    [refs.carriage, refs.topbarLamp].forEach(function (el) {
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); toggleLamp(r); });
    });

    refs.close.addEventListener('click', function (e) { e.preventDefault(); closeReader(); });
    refs.tocBtn.addEventListener('click', function (e) { e.preventDefault(); setTocOpen(r, !r.tocOpen); if (e.detail > 0) refs.tocBtn.blur(); });
    refs.tocClose.addEventListener('click', function (e) { e.preventDefault(); setTocOpen(r, false); });
    refs.searchBtn.addEventListener('click', function (e) { e.preventDefault(); setSearchOpen(r, !r.searchOpen); if (e.detail > 0) refs.searchBtn.blur(); });
    refs.searchClose.addEventListener('click', function () { setSearchOpen(r, false); });
    refs.searchPrev.addEventListener('click', function () { focusSearchMatch(r, r.searchIndex - 1); });
    refs.searchNext.addEventListener('click', function () { focusSearchMatch(r, r.searchIndex + 1); });
    refs.searchInput.addEventListener('input', function () { runSearch(r, refs.searchInput.value); });
    refs.searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); focusSearchMatch(r, r.searchIndex + (e.shiftKey ? -1 : 1)); }
      else if (e.key === 'Escape') { e.preventDefault(); setSearchOpen(r, false); }
    });

    // Subrayado contextual flotante + Drawer de notas
    refs.selPill.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); });
    refs.selPill.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      highlightCurrentSelection(r);
    });

    refs.notesBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    refs.notesBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!highlightCurrentSelection(r)) setNotesOpen(r, !r.notesOpen);
      if (e.detail > 0) refs.notesBtn.blur();
    });
    refs.notesClose.addEventListener('click', function (e) { e.preventDefault(); setNotesOpen(r, false); });
    refs.notesCopy.addEventListener('click', function (e) { e.preventDefault(); exportHighlightsMarkdown(r); });
    if (refs.ttsBtn) {
      refs.ttsBtn.addEventListener('click', function (e) { e.preventDefault(); toggleTts(r); if (e.detail > 0) refs.ttsBtn.blur(); });
    }

    refs.lampBtn.addEventListener('click', function (e) { e.preventDefault(); toggleLamp(r); if (e.detail > 0) refs.lampBtn.blur(); });
    refs.lampHero.addEventListener('click', function (e) { e.preventDefault(); toggleLamp(r); });
    refs.fontDec.addEventListener('click', function () { nudgeFontSize(r, -1); });
    refs.fontInc.addEventListener('click', function () { nudgeFontSize(r, 1); });
    refs.circadianNow.addEventListener('click', function () { applyCircadianNow(r); });
    refs.wcagApply.addEventListener('click', function () { applyWcagSpacing(r); });

    refs.playBtn.addEventListener('click', function (e) { e.preventDefault(); togglePlaying(r); if (e.detail > 0) refs.playBtn.blur(); });
    refs.fullBtn.addEventListener('click', function (e) { e.preventDefault(); toggleFullscreen(r); if (e.detail > 0) refs.fullBtn.blur(); });
    refs.settingsBtn.addEventListener('click', function (e) { e.preventDefault(); setSettingsOpen(r, !r.settingsOpen); if (e.detail > 0) refs.settingsBtn.blur(); });
    refs.settingsClose.addEventListener('click', function (e) { e.preventDefault(); setSettingsOpen(r, false); });
    refs.resetBtn.addEventListener('click', function (e) { e.preventDefault(); resetSettings(r); if (e.detail > 0) refs.resetBtn.blur(); });

    // Pestañas del dashboard
    refs.settings.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchDashboardTab(r, btn.getAttribute('data-tab'));
      });
    });

    // Botones visuales de elección (swatches y controles segmentados)
    refs.settings.querySelectorAll('[data-choice-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-choice-key');
        const val = btn.getAttribute('data-choice-val');
        if (!key || !(key in settings)) return;
        settings[key] = val;
        handleSettingChanged(r, key);
      });
    });

    // Sitios restringidos
    refs.blockCurrent.addEventListener('click', function () {
      const h = currentHost();
      if (!h) return;
      addBlockedHost(h);
      closeReader();
    });
    function submitBlockInput() {
      const val = normalizeHost(refs.blockInput.value);
      if (!val) return;
      addBlockedHost(val);
      refs.blockInput.value = '';
      renderBlockedHostsUI(r);
      showToast(r, 'Restringido: ' + val);
      if (isHostBlocked()) closeReader();
    }
    refs.blockAdd.addEventListener('click', submitBlockInput);
    refs.blockInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); submitBlockInput(); }
    });

    refs.settings.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () { applyPreset(r, btn.getAttribute('data-preset')); });
    });

    refs.lightSelect.addEventListener('change', function () {
      const val = parseInt(refs.lightSelect.value, 10);
      if (!Number.isFinite(val)) return;
      if (!settings.lampOn) { settings.lampOn = true; r.targetLampPower = 1; updateLampUI(r); wakeAnimation(r); }
      settings.lampIntensity = clamp(Math.round(val / 5) * 5, LIMITS.lampIntensity[0], LIMITS.lampIntensity[1]);
      applyAllModules(r, false); syncSettingsControls(r); saveSettings();
      refs.lightSelect.blur();
    });

    refs.settings.addEventListener('input', function (e) {
      const input = e.target;
      if (!input || !input.getAttribute) return;
      const key = input.getAttribute('data-set');
      if (!key || !(key in settings)) return;
      if (input.type === 'checkbox') settings[key] = !!input.checked;
      else if (input.type === 'range') {
        const spec = LIMITS[key];
        const value = parseFloat(input.value);
        settings[key] = Number.isFinite(value) ? (spec ? clamp(value, spec[0], spec[1]) : value) : settings[key];
      } else {
        settings[key] = input.value;
      }
      handleSettingChanged(r, key);
    });

    let downPos = null;
    refs.content.addEventListener('pointerdown', function (e) {
      if (e.button === 0) downPos = { x: e.clientX, y: e.clientY };
      hideSelectionPill(r);
    }, { passive: true });
    refs.content.addEventListener('pointerup', function () {
      window.setTimeout(function () { updateSelectionPill(r); }, 20);
    }, { passive: true });
    refs.content.addEventListener('click', function (e) {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6 || (e.target && e.target.closest && e.target.closest('a[href]'))) return;
      const sel = getShadowSelection(r);
      if (sel && collapseSpace(sel.toString()).length > 0) return;
      jumpToNearestLineAtClientY(r, e.clientY);
      if (r.ttsActive) restartTtsFromCurrentLine(r);
    });

    refs.root.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey) return;
      const origin = e.composedPath ? e.composedPath()[0] : e.target;
      if (origin && origin.closest && origin.closest('.lf-settings, .lf-topbar, .lf-toc, .lf-notes-drawer')) return;
      if (origin && origin.closest && origin.closest('table') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      hideSelectionPill(r);
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= r.metrics.vh * 0.8;
      if (Math.abs(delta) < 0.5) return;
      const now = performance.now();
      r._wheelAccum = (r._wheelAccum || 0) + delta;
      if (Math.abs(r._wheelAccum) < 12 || now - (r._lastWheelStep || 0) < 46) return;
      const dir = r._wheelAccum > 0 ? 1 : -1;
      r._wheelAccum = 0; r._lastWheelStep = now;
      stepLine(r, dir);
    }, { passive: false });

    let touchLastY = null;
    let touchAccum = 0;
    refs.root.addEventListener('touchstart', function (e) {
      showBar(r);
      const origin = e.composedPath ? e.composedPath()[0] : e.target;
      if (origin && origin.closest && origin.closest('.lf-settings, .lf-topbar, .lf-toc, .lf-notes-drawer')) { touchLastY = null; return; }
      if (e.touches && e.touches.length === 1) { touchLastY = e.touches[0].clientY; touchAccum = 0; }
    }, { passive: true });
    refs.root.addEventListener('touchmove', function (e) {
      if (touchLastY === null || !e.touches || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      touchAccum += (touchLastY - y); touchLastY = y;
      const stepPx = Math.max(24, r.metrics.lineH * 0.85);
      if (Math.abs(touchAccum) >= stepPx) {
        const dir = touchAccum > 0 ? 1 : -1; touchAccum = 0;
        stepLine(r, dir);
      }
    }, { passive: true });
    refs.root.addEventListener('touchend', function () { touchLastY = null; touchAccum = 0; }, { passive: true });

    refs.root.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') { showBar(r); return; }
      if (!refs.topbar.classList.contains('is-hidden')) scheduleBarHide(r); else showBar(r);
      const origin = e.composedPath ? e.composedPath()[0] : e.target;
      if (origin && origin.closest && origin.closest('.lf-topbar, .lf-settings, .lf-toc, .lf-notes-drawer')) return;
      r.pointerX = e.clientX - r.host.getBoundingClientRect().left;
      r.pointerActive = true;
      if (settings.sweepMode === 'pointer') wakeAnimation(r);
    }, { passive: true });

    refs.root.addEventListener('pointerdown', function (e) {
      const origin = e.composedPath ? e.composedPath()[0] : e.target;
      if (r.settingsOpen && origin && !origin.closest('.lf-settings, #lf-settings-btn')) setSettingsOpen(r, false);
      if (r.tocOpen && origin && !origin.closest('.lf-toc, #lf-toc-btn')) setTocOpen(r, false);
      if (r.notesOpen && origin && !origin.closest('.lf-notes-drawer, #lf-notes-btn')) setNotesOpen(r, false);
      showBar(r);
    }, { passive: true });

    refs.topbar.addEventListener('pointerenter', function () { if (r.hideTimer) { window.clearTimeout(r.hideTimer); r.hideTimer = 0; } });
    refs.topbar.addEventListener('pointerleave', function () { scheduleBarHide(r); });
    refs.settings.addEventListener('pointerenter', function () { if (r.hideTimer) { window.clearTimeout(r.hideTimer); r.hideTimer = 0; } });
    refs.settings.addEventListener('pointerleave', function () { scheduleBarHide(r); });
  }

  function handleSettingChanged(r, key) {
    if (!r || reader !== r) return;
    if (key === 'bionicMode') {
      applyBionicReading(r, settings.bionicMode);
      relayout(r, false);
      saveSettings();
      return;
    }
    if (key === 'sweepMode') {
      r.playing = false;
      r.finished = false; r.lineProgress = 0;
      const needPunctRelayout = settings.humanPauses && isAutoMode(settings.sweepMode) && !r.punctMeasured;
      applyAllModules(r, needPunctRelayout);
      applyAttenuation(r);
      updatePlayUI(r);
      syncSettingsControls(r);
      saveSettings();
      const modeMsg = isAutoMode(settings.sweepMode)
        ? 'Barrido rítmico · pulsa Espacio para iniciar'
        : (MODE_LABELS[settings.sweepMode] || settings.sweepMode);
      showToast(r, modeMsg);
      wakeAnimation(r);
      return;
    }
    if (key === 'wpm') {
      syncSettingsControls(r);
      updateProgressUI(r);
      saveSettings();
      return;
    }
    if (key === 'ttsRate') {
      syncSettingsControls(r);
      saveSettings();
      return;
    }
    if (key === 'humanPauses') {
      const needPunctRelayout = settings.humanPauses && isAutoMode(settings.sweepMode) && !r.punctMeasured;
      if (needPunctRelayout) relayout(r, false);
      saveSettings();
      return;
    }
    if (key === 'autoHideBar') {
      if (settings.autoHideBar) scheduleBarHide(r);
      else { if (r.hideTimer) { window.clearTimeout(r.hideTimer); r.hideTimer = 0; } r.refs.topbar.classList.remove('is-hidden'); }
      saveSettings();
      return;
    }
    if (key === 'clickSound') {
      saveSettings();
      if (settings.clickSound) playClick(r, 0.9);
      return;
    }
    const needsRelayout = (
      key === 'fontSize' || key === 'lineHeight' || key === 'letterSpacing' ||
      key === 'wordSpacing' || key === 'paragraphSpacing' || key === 'sheetWidth' ||
      key === 'railY' || key === 'fontFamily' || key === 'railStyle' || key === 'pageLayout'
    );
    applyAllModules(r, needsRelayout);
    syncSettingsControls(r);
    saveSettings();
  }

  /* ------------------------------------------------------------------ *
   *  TECLADO GLOBAL
   * ------------------------------------------------------------------ */

  function isTypingTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION' || !!el.isContentEditable;
  }

  function isButtonLike(el) {
    return !!(el && el.nodeType === 1 && el.closest('button, a[href], [role="button"], [role="link"]'));
  }

  function isAltLShortcut(e) {
    if (!e || !e.altKey || e.ctrlKey || e.metaKey) return false;
    if (typeof e.getModifierState === 'function' && e.getModifierState('AltGraph')) return false;
    return e.code === 'KeyL' || String(e.key || '').toLowerCase() === 'l' || (e.keyCode || e.which) === 76;
  }

  function trapFocusInReader(r, e) {
    if (!r || !r.shadow) return;
    const focusables = Array.from(r.shadow.querySelectorAll(
      'button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), select:not([disabled]):not([hidden]), a[href], summary, [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      if (el.closest('[aria-hidden="true"]')) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    if (!focusables.length) return;
    const active = r.shadow.activeElement;
    const idx = focusables.indexOf(active);
    if (e.shiftKey) {
      if (idx <= 0) {
        e.preventDefault();
        focusables[focusables.length - 1].focus();
      }
    } else if (idx === -1 || idx >= focusables.length - 1) {
      e.preventDefault();
      focusables[0].focus();
    }
  }

  function onKeyDown(e) {
    const key = String(e.key || '');
    const lower = key.toLowerCase();
    const code = e.code || '';

    if (diag.panel && (e.altKey || e.ctrlKey || e.metaKey)) logKey(e, 'captura');

    const disableGlobalAltL = !!(adapter && adapter.disableGlobalShortcut);
    const rawPath = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    const rawOrigin = rawPath && rawPath[0] && rawPath[0].nodeType === 1 ? rawPath[0] : null;

    if (!disableGlobalAltL && isAltLShortcut(e)) {
      if (!reader && rawOrigin && isTypingTarget(rawOrigin)) return;
      if (isHostBlocked() && !reader) return;
      if (!diag.panel) logKey(e, 'captura');
      altLKeyDownAt = performance.now();
      diag.altL.keydown += 1;
      if (e.repeat) diag.altL.ignoredRepeat += 1;
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      if (!e.repeat) { diag.altL.handled += 1; toggleReader(false); }
      refreshDiagPanel();
      return;
    }

    if (diag.panel && (key === 'Escape' || code === 'Escape')) {
      e.preventDefault(); e.stopPropagation(); closeDiagPanel(); return;
    }

    const r = reader;
    if (!r || !r.open) return;

    const origin = rawOrigin;

    if (key === 'Tab' || code === 'Tab') {
      trapFocusInReader(r, e);
      return;
    }

    if ((e.ctrlKey || e.metaKey) && (lower === 'f' || code === 'KeyF')) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      setSearchOpen(r, true);
      return;
    }

    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (lower === 'z' || code === 'KeyZ') && lastPresetSnapshot) {
      if (origin && (origin.tagName === 'INPUT' || origin.tagName === 'TEXTAREA')) return;
      e.preventDefault(); e.stopPropagation();
      undoLastPreset(r);
      return;
    }

    if (origin && isTypingTarget(origin)) {
      if (key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (r.searchOpen) setSearchOpen(r, false);
        else if (r.settingsOpen) setSettingsOpen(r, false);
      }
      return;
    }

    if (key === 'Escape' || code === 'Escape') {
      if (e.repeat) return;
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      if (r.searchOpen) setSearchOpen(r, false);
      else if (r.settingsOpen) setSettingsOpen(r, false);
      else if (r.notesOpen) setNotesOpen(r, false);
      else if (r.tocOpen) setTocOpen(r, false);
      else if (r.ttsActive) stopTts(r, false);
      else closeReader();
      return;
    }

    const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!plain) return;

    let handled = true;
    if (key === ' ' || code === 'Space') {
      if (origin && isButtonLike(origin)) handled = false;
      else if (isAutoMode(settings.sweepMode)) { if (!e.repeat) togglePlaying(r); }
      else stepLine(r, e.shiftKey ? -1 : 1);
    } else if (lower === 'p' || code === 'KeyP') {
      if (!e.repeat) togglePlaying(r);
    } else if (lower === 'v' || code === 'KeyV') {
      if (!e.repeat) toggleTts(r);
    } else if (key === '/' || code === 'Slash') {
      if (!e.repeat) setSearchOpen(r, true);
    } else if (lower === 't' || code === 'KeyT') {
      if (!e.repeat) setTocOpen(r, !r.tocOpen);
    } else if (lower === 'f' || code === 'KeyF') {
      if (!e.repeat) toggleFullscreen(r);
    } else if (lower === 'h' || code === 'KeyH') {
      if (!e.repeat && !highlightCurrentSelection(r)) showToast(r, 'Selecciona texto antes de pulsar H');
    } else if (key === '+' || key === '=' || key === ']') {
      nudgeWpm(r, 20);
    } else if (key === '-' || key === '[') {
      nudgeWpm(r, -20);
    } else if (key === 'ArrowDown' || code === 'ArrowDown' || lower === 'j' || code === 'KeyJ') {
      if (e.shiftKey) handled = false; else stepLine(r, 1);
    } else if (key === 'ArrowUp' || code === 'ArrowUp' || lower === 'k' || code === 'KeyK') {
      if (e.shiftKey) handled = false; else stepLine(r, -1);
    } else if (key === 'Home' || code === 'Home') {
      setActiveLine(r, 0, { resetProgress: true, sound: true });
    } else if (key === 'End' || code === 'End') {
      setActiveLine(r, Math.max(0, r.totalLines - 1), { resetProgress: true, sound: true });
    } else {
      handled = false;
    }

    if (!handled) return;
    e.preventDefault(); e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
  }

  function onKeyUp(e) {
    if (adapter && (adapter.disableGlobalShortcut || adapter.kind === 'extension-mv3')) return;
    if (!isAltLShortcut(e)) return;
    const rawPath = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    const rawOrigin = rawPath && rawPath[0] && rawPath[0].nodeType === 1 ? rawPath[0] : null;
    if (!reader && rawOrigin && isTypingTarget(rawOrigin)) return;
    if (isHostBlocked() && !reader) return;
    diag.altL.keyup += 1;
    refreshDiagPanel();
    const now = performance.now();
    if (now - altLKeyDownAt < 1000) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      return;
    }
    altLKeyDownAt = now;
    e.preventDefault(); e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    if (!e.repeat) toggleReader(false);
  }

  /* ------------------------------------------------------------------ *
   *  DIAGNÓSTICO Y API DE CONTROLADOR (Userscript + Extensión MV3)
   * ------------------------------------------------------------------ */

  function logKey(e, phase) {
    diag.keyLog.push({
      t: Math.round(performance.now()), phase: phase, key: String(e.key || ''), code: e.code || '',
      alt: !!e.altKey, ctrl: !!e.ctrlKey, shift: !!e.shiftKey, meta: !!e.metaKey, repeat: !!e.repeat
    });
    if (diag.keyLog.length > 24) diag.keyLog.shift();
    refreshDiagPanel();
  }

  function buildDiagnosticReport() {
    const out = [
      'DIAGNÓSTICO · LIGHTBEAM READER ' + VERSION,
      'Entorno: ' + (adapter && adapter.kind ? adapter.kind : 'standalone'),
      'URL: ' + location.href + ' (restringido: ' + (isHostBlocked() ? 'sí' : 'no') + ')',
      'Ventana: ' + window.innerWidth + '×' + window.innerHeight + ' · readyState=' + document.readyState,
      'Atajo Alt+L: keydown=' + diag.altL.keydown + ' atendidos=' + diag.altL.handled + ' toggles=' + diag.altL.toggles,
      'Módulos: papel=' + settings.paperTone + ' · textura=' + settings.paperTexture + ' · luz=' + settings.lightTemp + ' (dimToWarm=' + settings.dimToWarm + ') · hw=' + settings.hardwareMaterial + ' · guía=' + settings.railStyle + ' · modo=' + settings.sweepMode,
      'Sitios restringidos (' + settings.blockedHosts.length + '): ' + (settings.blockedHosts.join(', ') || 'ninguno')
    ];
    if (diag.lastError) out.push('Último error:\n' + diag.lastError);
    if (reader) out.push('Lector: abierto · dir=' + reader.dir + ' · ' + reader.totalLines + ' líneas · línea ' + (reader.currentLine + 1) + ' · subrayados=' + reader.highlights.length);
    return out.join('\n');
  }

  function openDiagPanel() {
    if (diag.panel) return;
    const host = document.createElement('div');
    host.id = 'lampara-diag-host';
    host.style.cssText = 'all: initial !important; position: fixed !important; top: 14px !important; right: 14px !important; bottom: 14px !important; width: min(520px, calc(100vw - 28px)) !important; z-index: 2147483647 !important; pointer-events: auto !important;';
    const shadow = host.attachShadow({ mode: 'open' });
    setSafeHTML(shadow, `<style>
      :host{all:initial}*,*::before,*::after{box-sizing:border-box}
      .d{display:flex;flex-direction:column;height:100%;background:#101318;color:#e6ebf0;border:1px solid rgba(207,216,227,.28);border-radius:12px;font-family:${UI_MONO};font-size:12.5px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.6)}
      .h,.f{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#161a22;border-bottom:1px solid rgba(207,216,227,.16)}
      .f{border-bottom:0;border-top:1px solid rgba(207,216,227,.16);gap:8px}
      button{all:unset;cursor:pointer;padding:5px 10px;border-radius:7px;border:1px solid rgba(207,216,227,.26);color:#f4f8fc}
      pre{flex:1;margin:0;padding:12px 14px;overflow:auto;white-space:pre-wrap;line-height:1.5}
    </style><div class="d"><div class="h"><strong>Diagnóstico · Lightbeam Reader ${VERSION}</strong><button type="button" data-a="c">✕</button></div><pre></pre><div class="f"><button type="button" data-a="cp">Copiar</button><button type="button" data-a="r">Actualizar</button><span class="m"></span></div></div>`);
    diag.panel = { host: host, body: shadow.querySelector('pre'), msg: shadow.querySelector('.m'), report: '' };
    shadow.querySelector('[data-a="c"]').addEventListener('click', closeDiagPanel);
    shadow.querySelector('[data-a="r"]').addEventListener('click', refreshDiagPanel);
    shadow.querySelector('[data-a="cp"]').addEventListener('click', function () {
      copyTextToClipboard(diag.panel.report, function (ok) { if (diag.panel) diag.panel.msg.textContent = ok ? 'Copiado' : 'Error al copiar'; });
    });
    document.documentElement.appendChild(host);
    refreshDiagPanel();
  }

  function closeDiagPanel() {
    if (!diag.panel) return;
    const h = diag.panel.host;
    diag.panel = null;
    if (h && h.parentNode) h.parentNode.removeChild(h);
  }

  function refreshDiagPanel() {
    if (!diag.panel) return;
    diag.panel.report = buildDiagnosticReport();
    diag.panel.body.textContent = diag.panel.report;
  }

  function toggleCurrentHostBlock(silent) {
    const h = currentHost();
    if (!h) return false;
    if (isHostBlocked(h)) {
      removeBlockedHost(h);
      syncLauncherVisibility();
      if (reader) renderBlockedHostsUI(reader);
      if (!silent) window.alert('Lightbeam Reader reactivado en ' + h);
      return false;
    } else {
      addBlockedHost(h);
      if (reader) closeReader();
      syncLauncherVisibility();
      if (!silent) window.alert('Lightbeam Reader restringido en ' + h + '.');
      return true;
    }
  }

  function toggleLauncherPreference() {
    settings.showButton = !settings.showButton;
    saveSettings();
    if (settings.showButton && !isHostBlocked()) {
      readerEverOpened = true;
      if (reader) showToast(reader, 'Botón flotante visible al cerrar');
      else createLauncher().style.setProperty('display', 'block', 'important');
    } else {
      removeLauncherHost();
    }
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('keydown', function (e) {
    if (isAltLShortcut(e)) { diag.altL.bubbleKeydown += 1; logKey(e, 'burbuja'); }
    else if (diag.panel && (e.altKey || e.ctrlKey || e.metaKey)) logKey(e, 'burbuja');
  }, false);
  window.addEventListener('pagehide', function () {
    if (reader) {
      const r = reader;
      stopTts(r, true);
      savePageProgress(r);
      r.open = false; r.disposed = true; reader = null;
      if (r.raf) window.cancelAnimationFrame(r.raf);
      if (r.ro) { try { r.ro.disconnect(); } catch (_) { /* nada */ } }
    }
    saveSettingsNow();
  });

  const controller = {
    version: VERSION,
    toggleReader: toggleReader,
    openReader: openReader,
    closeReader: closeReader,
    applyPreset: function (key) { applyPreset(reader, key); },
    applyCircadianNow: function () { applyCircadianNow(reader); },
    toggleCurrentHostBlock: toggleCurrentHostBlock,
    toggleLauncherPreference: toggleLauncherPreference,
    toggleDiagPanel: function () { if (diag.panel) closeDiagPanel(); else openDiagPanel(); },
    reloadSettingsFromStorage: function () {
      settings = loadInitialSettings();
      if (reader) {
        applyAllModules(reader, true);
        syncSettingsControls(reader);
      }
    },
    getStatus: function () {
      return {
        version: VERSION,
        open: !!reader,
        host: currentHost(),
        blocked: isHostBlocked(),
        paperTone: settings.paperTone,
        sweepMode: settings.sweepMode,
        lampIntensity: settings.lampIntensity,
        highlightsCount: reader ? reader.highlights.length : loadPageHighlights(storage).length
      };
    }
  };

  if (adapter && typeof adapter.onReady === 'function') {
    adapter.onReady(controller);
  }
  return controller;
}
