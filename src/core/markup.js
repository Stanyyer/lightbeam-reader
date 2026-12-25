/* ------------------------------------------------------------------ *
 *  MÓDULO 7: ICONOS Y MARKUP DEL LECTOR + DASHBOARD CON PESTAÑAS
 * ------------------------------------------------------------------ */

import {
  VERSION,
  PAPER_MODULES,
  LIGHT_TEMP_MODULES,
  HARDWARE_MODULES,
  PRESETS,
  LIGHT_PRESETS
} from './config.js';

export const ICONS = Object.freeze({
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 18h5.6M10.2 21h3.6M8.2 14.6a6 6 0 1 1 7.6 0c-.9.7-1.3 1.5-1.3 2.4h-5c0-.9-.4-1.7-1.3-2.4z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M19 13.2l1.6 1.2-1.8 3.1-1.9-.6a7.3 7.3 0 0 1-1.9 1.1L14.6 20h-3.6l-.4-2a7.3 7.3 0 0 1-1.9-1.1l-1.9.6-1.8-3.1L6.6 13a7 7 0 0 1 0-2.1L5 9.7l1.8-3.1 1.9.6a7.3 7.3 0 0 1 1.9-1.1l.4-2h3.6l.4 2a7.3 7.3 0 0 1 1.9 1.1l1.9-.6 1.8 3.1-1.6 1.2a7 7 0 0 1 0 2.3z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/></svg>',
  note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.5l5 5L9 20H4v-5L15.5 3.5z"/><path d="M13 6l5 5"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/></svg>',
  toc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h14"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>',
  text: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="18" r="2" fill="currentColor"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>'
});

export function buildReaderMarkup(hostLabel) {
  const lightOptions = LIGHT_PRESETS.map(function (p) {
    return '<option value="' + p.value + '">' + p.label + '</option>';
  }).join('') + '<option value="custom" hidden>Personalizada</option>';

  const presetCards = Object.keys(PRESETS).map(function (k) {
    const p = PRESETS[k];
    return `
      <button type="button" class="lf-preset-card" data-preset="${k}">
        <span class="lf-preset-swatch" style="background:${p.previewBg};box-shadow:inset 0 -8px 14px ${p.previewBeam}">
          <i style="background:${p.previewInk}"></i>
          <i style="background:${p.previewInk}"></i>
          <i style="background:${p.previewInk}"></i>
        </span>
        <span class="lf-preset-meta">
          <span class="lf-preset-name">${p.label}</span>
          <span class="lf-preset-sub">${p.sub}</span>
        </span>
      </button>
    `;
  }).join('');

  const tempSwatches = Object.keys(LIGHT_TEMP_MODULES).map(function (k) {
    const t = LIGHT_TEMP_MODULES[k];
    return `
      <button type="button" class="lf-temp-btn" data-choice-key="lightTemp" data-choice-val="${k}">
        <span class="lf-dot" style="background:${t.swatch}"></span>
        <span>${t.label.split(' ')[0]}</span>
        <span class="lf-temp-k">${t.kelvin}K</span>
      </button>
    `;
  }).join('');

  const paperSwatches = Object.keys(PAPER_MODULES).map(function (k) {
    const p = PAPER_MODULES[k];
    const badge = p.polarity === 'day' ? '☀' : '☾';
    return `
      <button type="button" class="lf-paper-btn" data-choice-key="paperTone" data-choice-val="${k}" title="${p.label} (${p.polarity === 'day' ? 'Polaridad positiva · ideal de día' : 'Baja luminancia · ideal de noche'})">
        <span class="lf-paper-chip" style="background:${p.swatchBg};color:${p.swatchInk}">${badge}</span>
        <span>${p.shortLabel}</span>
      </button>
    `;
  }).join('');

  const hardwareSwatches = Object.keys(HARDWARE_MODULES).map(function (k) {
    const h = HARDWARE_MODULES[k];
    return `
      <button type="button" class="lf-seg-btn" data-choice-key="hardwareMaterial" data-choice-val="${k}">
        <span class="lf-dot" style="width:12px;height:12px;background:${h.swatch}"></span>
        <span>${h.label}</span>
      </button>
    `;
  }).join('');

  const safeHost = hostLabel || 'este sitio';

  return `
    <div class="lf-root" id="lf-root" data-mode="band" data-rail="classic_carriage" data-lamp="on" data-light-stage="false" data-dark-paper="false" data-reduced-motion="false" data-layout="sheet" data-dir="ltr">
      <div class="lf-stage" id="lf-stage">
        <div class="lf-ambient" aria-hidden="true"></div>
        <div class="lf-column lf-paper" id="lf-paper" aria-hidden="true"></div>
        <div class="lf-column lf-paper-light" id="lf-paper-light" aria-hidden="true">
          <div class="lf-dark-glow"></div>
          <div class="lf-light-spot"></div>
          <div class="lf-light-band"></div>
          <div class="lf-light-lectern"></div>
          <div class="lf-light-grain"></div>
          <div class="lf-vignette-spot"></div>
          <div class="lf-vignette-band"></div>
        </div>
        <div class="lf-column lf-clip" id="lf-clip">
          <div class="lf-track" id="lf-track">
            <header class="lf-doc-head">
              <div class="lf-kicker">
                <span>Lámpara de lectura</span>
                <span class="lf-kicker-tag" id="lf-source-tag">Artículo</span>
                <span class="lf-rtl-badge" title="Dirección de lectura RTL detectada automáticamente">RTL</span>
              </div>
              <h1 class="lf-title" id="lf-title"></h1>
              <div class="lf-doc-meta" id="lf-meta"></div>
            </header>
            <div class="lf-content" id="lf-content"></div>
            <div class="lf-endmark">Fin del documento</div>
          </div>
        </div>

        <button type="button" class="lf-topbar-lamp" id="lf-topbar-lamp" aria-label="Alternar enfoque" title="Clic para alternar Modo Enfoque / Hoja completa">
          <span class="lf-topbar-lamp-slit" aria-hidden="true"></span>
        </button>

        <div class="lf-thin-ruler" aria-hidden="true"></div>

        <div class="lf-rail" aria-hidden="true">
          <span class="lf-rail-bar"><span class="lf-rail-progress" aria-hidden="true"></span></span>
          <span class="lf-stop lf-stop-left"></span>
          <span class="lf-stop lf-stop-right"></span>
        </div>
        <div class="lf-needle" aria-hidden="true"></div>
        <button type="button" class="lf-carriage" id="lf-carriage" aria-pressed="true" aria-label="Alternar enfoque" title="Clic para alternar Modo Enfoque / Hoja completa">
          <span class="lf-bushing lf-bushing-left" aria-hidden="true"></span>
          <span class="lf-bushing lf-bushing-right" aria-hidden="true"></span>
          <span class="lf-acrylic-lip" aria-hidden="true"></span>
          <span class="lf-wheel" aria-hidden="true"></span>
          <span class="lf-carriage-body" aria-hidden="true"></span>
          <span class="lf-slit" aria-hidden="true"></span>
          <span class="lf-lever" aria-hidden="true"></span>
          <span class="lf-knob" aria-hidden="true"></span>
        </button>
      </div>

      <button type="button" class="lf-sel-pill" id="lf-sel-pill" aria-label="Subrayar texto seleccionado">
        ${ICONS.note}
        <span>Subrayar</span>
      </button>

      <header class="lf-topbar" id="lf-topbar">
        <div class="lf-topbar-left">
          <button type="button" class="lf-icon-btn" id="lf-close" aria-label="Cerrar (Alt+L)" title="Cerrar lector (Alt+L)">${ICONS.close}</button>
          <button type="button" class="lf-icon-btn" id="lf-toc-btn" aria-expanded="false" aria-label="Índice (T)" title="Índice de secciones (T)">${ICONS.toc}</button>
          <div class="lf-progress" id="lf-progress-wrap" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <span class="lf-progress-num" id="lf-progress-text">0 / 0 · 0%</span>
            <span class="lf-progress-track" aria-hidden="true"><i class="lf-progress-fill" id="lf-progress-fill"></i></span>
          </div>
        </div>
        <div class="lf-topbar-right">
          <label class="lf-light-picker" title="Intensidad rápida de la lámpara">
            ${ICONS.sun}
            <select id="lf-light-select" aria-label="Intensidad de luz">${lightOptions}</select>
          </label>
          <button type="button" class="lf-icon-btn" id="lf-search-btn" aria-label="Buscar (/)" title="Buscar en el artículo (/)">${ICONS.search}</button>
          <button type="button" class="lf-icon-btn" id="lf-notes-btn" aria-expanded="false" aria-label="Notas y subrayados" title="Panel de subrayados (H para subrayar selección)">
            ${ICONS.note}
            <span class="lf-badge" id="lf-notes-badge">0</span>
          </button>
          <button type="button" class="lf-icon-btn" id="lf-tts-btn" aria-pressed="false" aria-label="Leer en voz alta (V)" title="Leer en voz alta sincronizado (V)">${ICONS.voice}</button>
          <button type="button" class="lf-icon-btn" id="lf-lamp-btn" aria-pressed="true" aria-label="Modo Enfoque / Hoja completa" title="Encendida: Enfoque · Apagada: Hoja completa">${ICONS.bulb}</button>
          <button type="button" class="lf-icon-btn" id="lf-play-btn" aria-pressed="false" aria-label="Barrido automático (Espacio / P)" title="Iniciar / Pausar barrido automático (Espacio / P)">${ICONS.play}</button>
          <button type="button" class="lf-icon-btn" id="lf-full-btn" aria-label="Pantalla completa (F)" title="Pantalla completa (F)">${ICONS.full}</button>
          <button type="button" class="lf-settings-pill-btn" id="lf-settings-btn" aria-expanded="false" aria-label="Panel de control" title="Abrir panel de control">
            ${ICONS.gear}
            <span>Panel</span>
          </button>
        </div>
      </header>

      <div class="lf-searchbar" id="lf-searchbar" role="search" aria-hidden="true">
        <input type="text" id="lf-search-input" placeholder="Buscar en el artículo…" autocomplete="off" spellcheck="false">
        <span class="lf-search-count" id="lf-search-count">0 / 0</span>
        <button type="button" id="lf-search-prev" title="Anterior (Shift+Enter)">↑</button>
        <button type="button" id="lf-search-next" title="Siguiente (Enter)">↓</button>
        <button type="button" id="lf-search-close" title="Cerrar (Esc)">✕</button>
      </div>

      <aside class="lf-toc" id="lf-toc" aria-label="Índice del artículo" aria-hidden="true">
        <div class="lf-drawer-head">
          <span>Índice de secciones</span>
          <button type="button" class="lf-settings-close" id="lf-toc-close" aria-label="Cerrar índice">${ICONS.close}</button>
        </div>
        <div class="lf-toc-list" id="lf-toc-list"></div>
      </aside>

      <aside class="lf-notes-drawer" id="lf-notes-drawer" aria-label="Notas y subrayados" aria-hidden="true">
        <div class="lf-drawer-head">
          <span>Subrayados guardados</span>
          <button type="button" class="lf-settings-close" id="lf-notes-close" aria-label="Cerrar notas">${ICONS.close}</button>
        </div>
        <div class="lf-notes-list" id="lf-notes-list"></div>
        <div class="lf-notes-foot">
          <button type="button" class="lf-action-btn" id="lf-notes-copy">${ICONS.copy}<span>Copiar en Markdown</span></button>
        </div>
      </aside>

      <aside class="lf-settings" id="lf-settings" aria-label="Panel de control de lectura" aria-hidden="true">
        <div class="lf-settings-head">
          <div class="lf-settings-brand">
            <h2 class="lf-settings-title">Lámpara de Lectura</h2>
            <span class="lf-ver-pill">v${VERSION}</span>
          </div>
          <button type="button" class="lf-settings-close" id="lf-settings-close" aria-label="Cerrar panel">${ICONS.close}</button>
        </div>

        <nav class="lf-tabs" role="tablist" aria-label="Secciones del panel">
          <button type="button" class="lf-tab-btn is-active" role="tab" aria-selected="true" data-tab="quick">${ICONS.spark}<span>Inicio</span></button>
          <button type="button" class="lf-tab-btn" role="tab" aria-selected="false" data-tab="optics">${ICONS.sun}<span>Luz</span></button>
          <button type="button" class="lf-tab-btn" role="tab" aria-selected="false" data-tab="paper">${ICONS.text}<span>Texto</span></button>
          <button type="button" class="lf-tab-btn" role="tab" aria-selected="false" data-tab="tools">${ICONS.sliders}<span>Más</span></button>
        </nav>

        <div class="lf-settings-scroll">
          <!-- PESTAÑA 1: INICIO RÁPIDO -->
          <section class="lf-tab-panel is-active" data-panel="quick" role="tabpanel">
            <div class="lf-quick-row">
              <button type="button" class="lf-lamp-hero" id="lf-lamp-hero" aria-pressed="true">
                <span class="lf-lamp-hero-label">${ICONS.bulb}<span>Modo Enfoque</span></span>
                <span class="lf-lamp-hero-state" id="lf-lamp-hero-state">Activo</span>
              </button>
              <div class="lf-stepper" aria-label="Tamaño de letra rápido">
                <button type="button" id="lf-font-dec" title="Reducir letra">A−</button>
                <span id="lf-font-quick">20 px</span>
                <button type="button" id="lf-font-inc" title="Aumentar letra">A+</button>
              </div>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Ambientes de lectura</span>
              </div>
              <div class="lf-preset-grid">${presetCards}</div>
              <button type="button" class="lf-action-btn" id="lf-circadian-now">
                ${ICONS.clock}
                <span>Adaptar ahora a la hora local (Circadiano)</span>
              </button>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Modo de enfoque</span>
              </div>
              <div class="lf-seg-group cols-2">
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="band">Banda</button>
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="paragraph">Párrafo</button>
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="sweep">Barrido</button>
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="pointer">Puntero</button>
              </div>
              <p class="lf-hint-text" id="lf-mode-desc"></p>
            </div>
          </section>

          <!-- PESTAÑA 2: LUZ Y ÓPTICA -->
          <section class="lf-tab-panel" data-panel="optics" role="tabpanel">
            <div class="lf-optics-preview" id="lf-optics-preview" aria-hidden="true">
              <div class="lf-optics-beam" id="lf-optics-beam"></div>
              <span class="lf-optics-dir" id="lf-optics-dir">LTR →</span>
              <span class="lf-optics-badge" id="lf-optics-kelvin">4500K · 90%</span>
              <div class="lf-optics-lines">
                <span></span>
                <span class="is-active"></span>
                <span></span>
              </div>
              <div class="lf-optics-carriage"></div>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Temperatura de luz</span>
              </div>
              <div class="lf-swatch-row">${tempSwatches}</div>
              <label class="lf-toggle-row" title="Al bajar el brillo por debajo de 90%, la luz se calienta automáticamente hacia 2000K para reducir el impacto circadiano nocturno">
                <span class="lf-toggle-info">
                  <span class="lf-toggle-title">Acoplamiento Dim-to-Warm</span>
                  <span class="lf-toggle-desc">Calienta el espectro al bajar intensidad (higiene nocturna).</span>
                </span>
                <input type="checkbox" data-set="dimToWarm"><span class="lf-switch"></span>
              </label>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Geometría del haz</span>
              </div>
              <div class="lf-settings-grid">
                <label class="lf-field lf-field-wide">
                  <span class="lf-field-head"><span class="lf-field-label">Intensidad de lámpara</span><output data-out="lampIntensity"></output></span>
                  <input type="range" data-set="lampIntensity" min="15" max="140" step="5">
                </label>
                <label class="lf-field lf-field-wide" title="ANSI/IES RP-1-20 recomienda ≤3:1 en entorno inmediato; reserva 7:1–10:1 para habitaciones oscuras.">
                  <span class="lf-field-head"><span class="lf-field-label">Contraste de entorno</span><output data-out="surroundContrast"></output></span>
                  <input type="range" data-set="surroundContrast" min="20" max="100" step="5">
                </label>
                <label class="lf-field" title="Proyecta más luz hacia las próximas 14–15 letras (rango perceptual de Rayner). Se invierte automáticamente en textos RTL.">
                  <span class="lf-field-head"><span class="lf-field-label">Adelanto parafoveal</span><output data-out="parafovealBias"></output></span>
                  <input type="range" data-set="parafovealBias" min="0" max="100" step="5">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Difuminación</span><output data-out="beamSoftness"></output></span>
                  <input type="range" data-set="beamSoftness" min="0" max="100" step="5">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Líneas en banda</span><output data-out="bandLines"></output></span>
                  <input type="range" data-set="bandLines" min="1" max="3" step="1">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Ventana vertical</span><output data-out="lampRadius"></output></span>
                  <input type="range" data-set="lampRadius" min="22" max="62" step="2">
                </label>
              </div>
              <p class="lf-hint-text">Norma ergonómica: ≤3:1 es óptimo para entorno inmediato; valores altos (7:1–10:1) se recomiendan solo en habitaciones oscuras.</p>
            </div>
          </section>

          <!-- PESTAÑA 3: PAPEL Y TEXTO (WCAG 2.1) -->
          <section class="lf-tab-panel" data-panel="paper" role="tabpanel">
            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Superficie de papel</span>
              </div>
              <div class="lf-swatch-row">${paperSwatches}</div>
              <p class="lf-hint-text">☀ Polaridad positiva maximiza la nitidez diurna; ☾ modos oscuros reducen deslumbramiento nocturno.</p>
              <div class="lf-seg-group cols-4">
                <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="cotton">Algodón</button>
                <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="laid">Verjurado</button>
                <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="linen">Lino</button>
                <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="none">Liso</button>
              </div>
              <label class="lf-field">
                <span class="lf-field-head"><span class="lf-field-label">Relieve de textura (512px)</span><output data-out="textureStrength"></output></span>
                <input type="range" data-set="textureStrength" min="0" max="100" step="5">
              </label>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Tipografía y espaciado WCAG 2.1</span>
              </div>
              <div class="lf-seg-group">
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="sans">Sans</button>
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="serif">Serif</button>
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="mono">Mono</button>
              </div>
              <div class="lf-seg-group cols-2">
                <button type="button" class="lf-seg-btn" data-choice-key="pageLayout" data-choice-val="sheet">Hoja con márgenes</button>
                <button type="button" class="lf-seg-btn" data-choice-key="pageLayout" data-choice-val="infinite">Pantalla completa</button>
              </div>
              <div class="lf-settings-grid">
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Tamaño letra</span><output data-out="fontSize"></output></span>
                  <input type="range" data-set="fontSize" min="16" max="30" step="1">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Interlineado</span><output data-out="lineHeight"></output></span>
                  <input type="range" data-set="lineHeight" min="1.4" max="2.4" step="0.05">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Espacio letras</span><output data-out="letterSpacing"></output></span>
                  <input type="range" data-set="letterSpacing" min="0" max="0.20" step="0.02">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Espacio palabras</span><output data-out="wordSpacing"></output></span>
                  <input type="range" data-set="wordSpacing" min="0" max="0.30" step="0.02">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Espacio párrafos</span><output data-out="paragraphSpacing"></output></span>
                  <input type="range" data-set="paragraphSpacing" min="1.0" max="2.5" step="0.1">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Ancho columna</span><output data-out="sheetWidth"></output></span>
                  <input type="range" data-set="sheetWidth" min="54" max="82" step="1">
                </label>
              </div>
              <button type="button" class="lf-action-btn" id="lf-wcag-apply">
                ${ICONS.spark}
                <span>Aplicar espaciado accesible WCAG AA</span>
              </button>
            </div>
          </section>

          <!-- PESTAÑA 4: HERRAMIENTAS, HARDWARE Y SITIOS -->
          <section class="lf-tab-panel" data-panel="tools" role="tabpanel">
            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Hardware y marcador</span>
              </div>
              <div class="lf-seg-group cols-2">
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="classic_carriage">Carro cinético</button>
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="top_bar">Atril superior</button>
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="thin_ruler">Regleta acrílica</button>
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="hidden">Sin marcador</button>
              </div>
              <div class="lf-seg-group">${hardwareSwatches}</div>
              <label class="lf-field">
                <span class="lf-field-head"><span class="lf-field-label">Altura de lectura / riel</span><output data-out="railY"></output></span>
                <input type="range" data-set="railY" min="46" max="68" step="0.5">
              </label>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Ritmo, voz y accesibilidad</span>
              </div>
              <div class="lf-settings-grid">
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Velocidad barrido</span><output data-out="wpm"></output></span>
                  <input type="range" data-set="wpm" min="100" max="500" step="10">
                </label>
                <label class="lf-field">
                  <span class="lf-field-head"><span class="lf-field-label">Velocidad voz (TTS)</span><output data-out="ttsRate"></output></span>
                  <input type="range" data-set="ttsRate" min="0.7" max="1.8" step="0.1">
                </label>
              </div>
              <div class="lf-toggle-list">
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Pausas humanas (wrap-up)</span>
                    <span class="lf-toggle-desc">Micro-pausas naturales en comas, puntos y saltos de párrafo.</span>
                  </span>
                  <input type="checkbox" data-set="humanPauses"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Reducir movimiento</span>
                    <span class="lf-toggle-desc">Desactiva animaciones y suavizados para mayor calma visual.</span>
                  </span>
                  <input type="checkbox" data-set="reducedMotion"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Ancla visual inicial (opcional)</span>
                    <span class="lf-toggle-desc">Negrita inicial por palabra; preferencia visual (no acelera la lectura).</span>
                  </span>
                  <input type="checkbox" data-set="bionicMode"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Autoocultar barra superior</span>
                    <span class="lf-toggle-desc">Oculta los controles tras 2,8 s sin mover el ratón.</span>
                  </span>
                  <input type="checkbox" data-set="autoHideBar"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Botón flotante al cerrar</span>
                    <span class="lf-toggle-desc">Muestra un acceso discreto en la esquina inferior derecha.</span>
                  </span>
                  <input type="checkbox" data-set="showButton"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Clic mecánico (tono fijo)</span>
                    <span class="lf-toggle-desc">Pulso acústico tenue sin variación de tono; el silencio es más seguro.</span>
                  </span>
                  <input type="checkbox" data-set="clickSound"><span class="lf-switch"></span>
                </label>
              </div>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Sitios restringidos</span>
              </div>
              <button type="button" class="lf-mini-btn is-danger" id="lf-block-current" style="width:100%;">Desactivar en ${safeHost}</button>
              <div class="lf-block-row">
                <input type="text" id="lf-block-input" placeholder="Ej. youtube.com, docs.google.com" autocomplete="off" spellcheck="false">
                <button type="button" class="lf-mini-btn" id="lf-block-add">Añadir</button>
              </div>
              <div class="lf-chips" id="lf-block-list"></div>
            </div>
          </section>
        </div>

        <div class="lf-settings-foot">
          <span class="lf-settings-hint">
            <span class="lf-kbd-item"><kbd>Espacio</kbd> pausa</span>
            <span class="lf-kbd-item"><kbd>V</kbd> voz</span>
            <span class="lf-kbd-item"><kbd>/</kbd> buscar</span>
            <span class="lf-kbd-item"><kbd>H</kbd> subrayar</span>
          </span>
          <button type="button" class="lf-reset-btn" id="lf-reset-btn">Restablecer</button>
        </div>
      </aside>

      <div class="lf-toast" id="lf-toast" role="status" aria-live="polite"></div>
    </div>
  `;
}
