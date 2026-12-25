/* Lightbeam Reader v4.2.2 · Content Script (Manifest V3) */

(function () {
  'use strict';

  // === src/core/config.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 1: CONFIGURACIÓN, PRESETS, ÓPTICA DIRECCIONAL Y CIRCADIANA
 * ------------------------------------------------------------------ */

const VERSION = '4.2.2';
const STORAGE_KEY = 'lampara-lectora.settings.v4';
const LEGACY_STORAGE_KEY = 'lampara-lectora.settings.v3';
const PROGRESS_KEY = 'lampara-lectora.progress.v1';
const HIGHLIGHTS_KEY = 'lampara-lectora.highlights.v1';
const MAX_SAVED_URLS = 60;

const UI_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
const UI_MONO = "'JetBrains Mono', 'IBM Plex Mono', 'Courier Prime', 'Courier New', monospace";

const FONT_STACKS = Object.freeze({
  sans: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
  serif: "'Charter', 'Iowan Old Style', 'Georgia', 'Cambria', serif",
  mono: "'Courier Prime', 'IBM Plex Mono', 'Courier New', monospace"
});

// Superficies de papel con polaridad explícita (Piepenbrock et al., 2014)
const PAPER_MODULES = Object.freeze({
  white_day: {
    label: 'Blanco día',
    shortLabel: 'Día',
    polarity: 'day',
    swatchBg: '#ffffff',
    swatchInk: '#111317',
    stageBg: '#e8ecf1',
    paper: '#ffffff',
    ink: '#111317',
    inkSoft: 'rgba(17, 19, 23, 0.58)',
    rule: 'rgba(17, 19, 23, 0.14)',
    link: '#1750a8',
    codeBg: 'rgba(17, 19, 23, 0.055)',
    hlBg: 'rgba(250, 204, 65, 0.42)',
    paperEdge: 'rgba(0, 0, 0, 0.07)',
    paperShade: 'rgba(15, 23, 42, 0.035)',
    imgFilter: 'none',
    vigRgb: '18 24 34',
    isDarkPaper: false,
    isLightStage: true
  },
  white_dark: {
    label: 'Estudio claro',
    shortLabel: 'Estudio',
    polarity: 'day',
    swatchBg: '#f6f6f3',
    swatchInk: '#121316',
    stageBg: '#101215',
    paper: '#f6f6f3',
    ink: '#121316',
    inkSoft: 'rgba(18, 19, 22, 0.62)',
    rule: 'rgba(18, 19, 22, 0.16)',
    link: '#1b4f9c',
    codeBg: 'rgba(18, 19, 22, 0.06)',
    hlBg: 'rgba(250, 204, 65, 0.36)',
    paperEdge: 'rgba(255, 255, 255, 0.68)',
    paperShade: 'rgba(0, 0, 0, 0.08)',
    imgFilter: 'none',
    vigRgb: '10 12 16',
    isDarkPaper: false,
    isLightStage: false
  },
  ivory: {
    label: 'Algodón marfil',
    shortLabel: 'Marfil',
    polarity: 'day',
    swatchBg: '#f3eee4',
    swatchInk: '#191713',
    stageBg: '#121210',
    paper: '#f3eee4',
    ink: '#191713',
    inkSoft: 'rgba(25, 23, 19, 0.62)',
    rule: 'rgba(25, 23, 19, 0.17)',
    link: '#5a3a18',
    codeBg: 'rgba(25, 23, 19, 0.065)',
    hlBg: 'rgba(235, 182, 68, 0.38)',
    paperEdge: 'rgba(255, 251, 242, 0.55)',
    paperShade: 'rgba(42, 30, 14, 0.12)',
    imgFilter: 'sepia(0.06) saturate(0.96)',
    vigRgb: '14 12 10',
    isDarkPaper: false,
    isLightStage: false
  },
  eink: {
    label: 'E-Ink neutro',
    shortLabel: 'E-Ink',
    polarity: 'day',
    swatchBg: '#e8e8e4',
    swatchInk: '#18191c',
    stageBg: '#18191c',
    paper: '#e8e8e4',
    ink: '#18191c',
    inkSoft: 'rgba(24, 25, 28, 0.62)',
    rule: 'rgba(24, 25, 28, 0.18)',
    link: '#2a4d7c',
    codeBg: 'rgba(24, 25, 28, 0.07)',
    hlBg: 'rgba(220, 190, 90, 0.34)',
    paperEdge: 'rgba(255, 255, 255, 0.35)',
    paperShade: 'rgba(0, 0, 0, 0.09)',
    imgFilter: 'saturate(0.85) contrast(1.02)',
    vigRgb: '16 17 20',
    isDarkPaper: false,
    isLightStage: false
  },
  crema: {
    label: 'Crema clásico',
    shortLabel: 'Crema',
    polarity: 'day',
    swatchBg: '#e3d7bf',
    swatchInk: '#17130e',
    stageBg: '#0c0b09',
    paper: '#e3d7bf',
    ink: '#17130e',
    inkSoft: 'rgba(23, 19, 14, 0.64)',
    rule: 'rgba(23, 19, 14, 0.20)',
    link: '#5b340c',
    codeBg: 'rgba(23, 19, 14, 0.08)',
    hlBg: 'rgba(232, 174, 62, 0.38)',
    paperEdge: 'rgba(255, 246, 224, 0.42)',
    paperShade: 'rgba(64, 40, 14, 0.20)',
    imgFilter: 'sepia(0.14) saturate(0.92)',
    vigRgb: '10 9 7',
    isDarkPaper: false,
    isLightStage: false
  },
  sepia: {
    label: 'Sepia editorial',
    shortLabel: 'Sepia',
    polarity: 'night',
    swatchBg: '#d2ba95',
    swatchInk: '#1b1209',
    stageBg: '#0c0a08',
    paper: '#d2ba95',
    ink: '#1b1209',
    inkSoft: 'rgba(27, 18, 9, 0.66)',
    rule: 'rgba(27, 18, 9, 0.24)',
    link: '#5c3106',
    codeBg: 'rgba(27, 18, 9, 0.09)',
    hlBg: 'rgba(226, 156, 44, 0.36)',
    paperEdge: 'rgba(255, 238, 205, 0.34)',
    paperShade: 'rgba(66, 38, 12, 0.28)',
    imgFilter: 'sepia(0.28) saturate(0.86)',
    vigRgb: '10 8 6',
    isDarkPaper: false,
    isLightStage: false
  },
  dark_neutral: {
    label: 'Nocturno neutro',
    shortLabel: 'Noche',
    polarity: 'night',
    swatchBg: '#16181d',
    swatchInk: '#ebedf0',
    stageBg: '#08090c',
    paper: '#15181e',
    ink: '#edf0f4',
    inkSoft: 'rgba(237, 240, 244, 0.66)',
    rule: 'rgba(237, 240, 244, 0.16)',
    link: '#8cb8ff',
    codeBg: 'rgba(255, 255, 255, 0.075)',
    hlBg: 'rgba(130, 182, 255, 0.28)',
    paperEdge: 'rgba(255, 255, 255, 0.10)',
    paperShade: 'rgba(0, 0, 0, 0.48)',
    imgFilter: 'brightness(0.88) contrast(1.03)',
    vigRgb: '5 6 8',
    isDarkPaper: true,
    isLightStage: false
  },
  oled_amber: {
    label: 'OLED Ámbar',
    shortLabel: 'Ámbar',
    polarity: 'night',
    swatchBg: '#060606',
    swatchInk: '#ebd09b',
    stageBg: '#000000',
    paper: '#060607',
    ink: '#ebd09b',
    inkSoft: 'rgba(235, 208, 155, 0.64)',
    rule: 'rgba(235, 208, 155, 0.18)',
    link: '#ffdf9e',
    codeBg: 'rgba(235, 208, 155, 0.085)',
    hlBg: 'rgba(232, 174, 62, 0.30)',
    paperEdge: 'rgba(235, 208, 155, 0.14)',
    paperShade: 'rgba(0, 0, 0, 0.85)',
    imgFilter: 'sepia(0.28) saturate(0.75) brightness(0.74)',
    vigRgb: '0 0 0',
    isDarkPaper: true,
    isLightStage: false
  }
});

// Temperaturas de luz con metadatos Kelvin y RGB numéricos para interpolación Dim-to-Warm
const LIGHT_TEMP_MODULES = Object.freeze({
  cool_white: {
    label: 'Fría diurna',
    kelvin: 6000,
    swatch: '#dceeff',
    rgbArr: [244, 250, 255],
    glowArr: [198, 224, 255],
    rgb: '244 250 255',
    glowRgb: '198 224 255'
  },
  neutral_white: {
    label: 'Neutra',
    kelvin: 4500,
    swatch: '#fff8ec',
    rgbArr: [255, 251, 243],
    glowArr: [232, 238, 248],
    rgb: '255 251 243',
    glowRgb: '232 238 248'
  },
  warm: {
    label: 'Cálida',
    kelvin: 2700,
    swatch: '#ffe2b0',
    rgbArr: [255, 236, 198],
    glowArr: [244, 192, 112],
    rgb: '255 236 198',
    glowRgb: '244 192 112'
  },
  amber: {
    label: 'Ámbar noche',
    kelvin: 2000,
    swatch: '#ffc773',
    rgbArr: [255, 208, 128],
    glowArr: [236, 158, 62],
    rgb: '255 208 128',
    glowRgb: '236 158 62'
  }
});

const HARDWARE_MODULES = Object.freeze({
  steel: {
    label: 'Acero',
    swatch: 'linear-gradient(135deg, #eef3f7, #7d8791)',
    accent: '#cfd8e3',
    accentBright: '#f4f8fc',
    uiLine: 'rgba(207, 216, 227, 0.18)',
    barGrad: 'linear-gradient(180deg, #eef3f7 0%, #c6cfd8 22%, #8e98a2 48%, #545d66 74%, #252a30 100%)',
    stopGrad: 'radial-gradient(circle at 34% 28%, #ffffff 0%, #cfd7df 26%, #7d8791 58%, #343a40 84%, #15181b 100%)',
    bodyGrad: 'linear-gradient(180deg, #8b95a0 0%, #555e67 20%, #2d3339 52%, #181c20 84%, #0c0e11 100%)',
    wheelRim: '#8a95a0',
    wheelToothA: '#555f68',
    wheelToothB: '#1c2024',
    wheelHub: 'radial-gradient(circle at 35% 28%, #ffffff 0%, #cfd8e3 30%, #838e99 60%, #3a4047 100%)',
    leverGrad: 'linear-gradient(180deg, #e2e8ef, #87929d 55%, #3d444b)',
    knobGrad: 'radial-gradient(circle at 35% 30%, #ffffff, #9da7b2 50%, #343a40)',
    rivetColor: '#8d97a2',
    rulerColor: 'rgba(207, 216, 227, 0.56)',
    texKind: 'brushed_steel'
  },
  graphite: {
    label: 'Grafito',
    swatch: 'linear-gradient(135deg, #5a6068, #1a1c20)',
    accent: '#a8b0ba',
    accentBright: '#e4e8ee',
    uiLine: 'rgba(180, 188, 198, 0.16)',
    barGrad: 'linear-gradient(180deg, #52575e 0%, #3a3e44 26%, #24272b 58%, #15171a 100%)',
    stopGrad: 'radial-gradient(circle at 34% 28%, #6c727a 0%, #3a3e44 38%, #1e2024 74%, #0d0e10 100%)',
    bodyGrad: 'linear-gradient(180deg, #454950 0%, #2c2f35 28%, #191b1f 62%, #0e1012 100%)',
    wheelRim: '#555b63',
    wheelToothA: '#3b3f46',
    wheelToothB: '#15171a',
    wheelHub: 'radial-gradient(circle at 35% 28%, #8f97a1 0%, #50565f 36%, #2a2d33 68%, #131518 100%)',
    leverGrad: 'linear-gradient(180deg, #747c86, #43484f 55%, #1d2024)',
    knobGrad: 'radial-gradient(circle at 35% 30%, #9ca4ae, #4e545c 52%, #1d2024)',
    rivetColor: '#5c626a',
    rulerColor: 'rgba(176, 186, 198, 0.48)',
    texKind: 'sandblasted_graphite'
  },
  bronze: {
    label: 'Bronce',
    swatch: 'linear-gradient(135deg, #f0d7a8, #705531)',
    accent: '#e8c27a',
    accentBright: '#fff1cc',
    uiLine: 'rgba(232, 194, 122, 0.20)',
    barGrad: 'linear-gradient(180deg, #83725b 0%, #dfc9a0 18%, #a68f6d 42%, #504233 70%, #19140f 100%)',
    stopGrad: 'radial-gradient(circle at 35% 28%, #f4e4c0 0%, #b29a70 24%, #6e5a3f 52%, #2d2419 78%, #100d0a 100%)',
    bodyGrad: 'linear-gradient(180deg, #776854 0%, #4b4034 20%, #2b241d 52%, #17130f 84%, #0b0907 100%)',
    wheelRim: '#79654a',
    wheelToothA: '#4e4235',
    wheelToothB: '#1a1511',
    wheelHub: 'radial-gradient(circle at 35% 28%, #fff0cf 0%, #dcb374 28%, #9c763e 58%, #49341d 100%)',
    leverGrad: 'linear-gradient(180deg, #e0ba7a, #8d6734 55%, #4a341a)',
    knobGrad: 'radial-gradient(circle at 35% 30%, #f8e7c2, #a9814a 50%, #3b2a17)',
    rivetColor: '#7b674a',
    rulerColor: 'rgba(232, 194, 122, 0.56)',
    texKind: 'brushed_bronze'
  }
});

// 4 Ambientes curados (SOLO cambian luz, papel y contraste — nunca sobrescriben tu guía, fuente o modo)
const PRESETS = Object.freeze({
  daylight: {
    label: 'Día',
    sub: 'Blanco nítido · luz fresca',
    previewBg: '#ffffff',
    previewInk: '#111317',
    previewBeam: 'rgba(198, 224, 255, 0.55)',
    patch: {
      paperTone: 'white_day', paperTexture: 'none', textureStrength: 0,
      lightTemp: 'cool_white', lampOn: true, lampIntensity: 90,
      surroundContrast: 35, dimToWarm: false, hardwareMaterial: 'steel'
    }
  },
  sepia_warm: {
    label: 'Sepia cálido',
    sub: 'Papel sepia · luz amarilla suave',
    previewBg: '#d2ba95',
    previewInk: '#1b1209',
    previewBeam: 'rgba(255, 224, 152, 0.72)',
    patch: {
      paperTone: 'sepia', paperTexture: 'cotton', textureStrength: 35,
      lightTemp: 'warm', lampOn: true, lampIntensity: 90,
      surroundContrast: 50, dimToWarm: true, hardwareMaterial: 'bronze'
    }
  },
  studio_night: {
    label: 'Estudio noche',
    sub: 'Grafito suave · enfoque limpio',
    previewBg: '#15181e',
    previewInk: '#edf0f4',
    previewBeam: 'rgba(255, 232, 186, 0.45)',
    patch: {
      paperTone: 'dark_neutral', paperTexture: 'linen', textureStrength: 22,
      lightTemp: 'neutral_white', lampOn: true, lampIntensity: 65,
      surroundContrast: 55, dimToWarm: true, hardwareMaterial: 'steel'
    }
  },
  oled_night: {
    label: 'OLED ámbar',
    sub: '2000K · noche profunda',
    previewBg: '#060607',
    previewInk: '#ebd09b',
    previewBeam: 'rgba(255, 198, 112, 0.50)',
    patch: {
      paperTone: 'oled_amber', paperTexture: 'none', textureStrength: 0,
      lightTemp: 'amber', lampOn: true, lampIntensity: 65,
      surroundContrast: 60, dimToWarm: true, hardwareMaterial: 'bronze'
    }
  }
});

// Alias de compatibilidad para popups o configs antiguas
const LEGACY_PRESET_MAP = Object.freeze({
  studio: 'studio_night',
  cotton_book: 'sepia_warm',
  vintage: 'sepia_warm',
  night_calm: 'studio_night'
});

function resolvePresetKey(key) {
  if (key && Object.prototype.hasOwnProperty.call(PRESETS, key)) return key;
  if (key && Object.prototype.hasOwnProperty.call(LEGACY_PRESET_MAP, key)) return LEGACY_PRESET_MAP[key];
  return null;
}

// Perfil horario circadiano (Consenso Brown et al., 2022 - PLOS Biology)
function resolveCircadianPresetKey(hour) {
  const h = Number.isFinite(hour) ? hour : new Date().getHours();
  if (h >= 7 && h < 17) return 'daylight';
  if (h >= 17 && h < 20) return 'sepia_warm';
  if (h >= 20 && h < 22) return 'studio_night';
  return 'oled_night';
}

const WCAG_SPACING_PATCH = Object.freeze({
  fontFamily: 'sans',
  lineHeight: 1.85,
  letterSpacing: 0.12,
  wordSpacing: 0.16,
  paragraphSpacing: 2.0,
  sheetWidth: 62
});

const PAPER_TEXTURES = ['none', 'cotton', 'laid', 'linen'];
const PAGE_LAYOUTS = ['sheet', 'infinite'];
// 3 guías coherentes con su luz física (se retira thin_ruler y se migra a classic_carriage)
const RAIL_STYLES = ['classic_carriage', 'top_bar', 'hidden'];
const PAUSE_STYLES = ['fast', 'natural', 'calm'];
const PAUSE_MULTIPLIERS = Object.freeze({
  fast: 0.72,
  natural: 1.0,
  calm: 1.38
});
const FONTS = ['sans', 'serif', 'mono'];

// 3 modos primarios claros en el panel (manteniendo 'paragraph' soportado internamente/migrado)
const SWEEP_MODES = ['band', 'paragraph', 'sweep', 'pointer'];

const LEGACY_MODE_MAP = Object.freeze({
  lectern: 'band',
  center: 'band',
  teleprompter: 'sweep'
});

const LEGACY_RAIL_MAP = Object.freeze({
  thin_ruler: 'classic_carriage'
});

const MODE_LABELS = Object.freeze({
  band: 'Banda',
  paragraph: 'Párrafo',
  sweep: 'Barrido',
  pointer: 'Puntero'
});

const MODE_DESCS = Object.freeze({
  band: 'Ilumina la franja que estás leyendo con atenuación suave arriba y abajo.',
  paragraph: 'Destaca completo el párrafo activo y atenúa el resto.',
  sweep: 'Avanza línea por línea a tu ritmo (Espacio para iniciar o pausar).',
  pointer: 'El foco de luz sigue suavemente el cursor del ratón.'
});

const DEFAULTS = Object.freeze({
  fontSize: 20,
  lineHeight: 1.85,
  letterSpacing: 0,
  wordSpacing: 0,
  paragraphSpacing: 1.25,
  sheetWidth: 66,
  railY: 56,
  bandLines: 2,
  lampRadius: 40,
  lampIntensity: 90,
  parafovealBias: 55,
  surroundContrast: 50,
  beamSoftness: 55,
  textureStrength: 28,
  paperTone: 'dark_neutral',
  paperTexture: 'linen',
  pageLayout: 'sheet',
  lightTemp: 'neutral_white',
  dimToWarm: true,
  hardwareMaterial: 'steel',
  railStyle: 'classic_carriage',
  fontFamily: 'sans',
  wpm: 230,
  ttsRate: 1.0,
  pauseStyle: 'natural',
  sweepMode: 'band',
  lampOn: true,
  humanPauses: true,
  bionicMode: false,
  reducedMotion: false,
  autoHideBar: true,
  showButton: true,
  clickSound: false,
  blockedHosts: []
});

const LIMITS = Object.freeze({
  fontSize: [16, 30, 1],
  lineHeight: [1.4, 2.4, 0.05],
  letterSpacing: [0, 0.20, 0.02],
  wordSpacing: [0, 0.30, 0.02],
  paragraphSpacing: [1.0, 2.5, 0.1],
  sheetWidth: [54, 82, 1],
  railY: [46, 68, 0.5],
  bandLines: [1, 3, 1],
  lampRadius: [22, 62, 2],
  lampIntensity: [15, 140, 5],
  parafovealBias: [0, 100, 5],
  surroundContrast: [20, 100, 5],
  beamSoftness: [0, 100, 5],
  textureStrength: [0, 100, 5],
  wpm: [100, 500, 10],
  ttsRate: [0.7, 1.8, 0.1]
});

// Sincronizado con DEFAULTS.lampIntensity (90%) y presets nocturnos (65%)
const LIGHT_PRESETS = [
  { value: 30, label: 'Luz íntima (30%)' },
  { value: 65, label: 'Luz serena (65%)' },
  { value: 90, label: 'Luz plena (90%)' },
  { value: 125, label: 'Luz alta (125%)' }
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeHost(raw) {
  let h = String(raw || '').trim().toLowerCase();
  h = h.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '').replace(/^www\./, '');
  return h;
}

function normalizeSweepMode(raw) {
  if (SWEEP_MODES.indexOf(raw) !== -1) return raw;
  if (raw && Object.prototype.hasOwnProperty.call(LEGACY_MODE_MAP, raw)) return LEGACY_MODE_MAP[raw];
  return DEFAULTS.sweepMode;
}

function normalizeRailStyle(raw) {
  if (RAIL_STYLES.indexOf(raw) !== -1) return raw;
  if (raw && Object.prototype.hasOwnProperty.call(LEGACY_RAIL_MAP, raw)) return LEGACY_RAIL_MAP[raw];
  return DEFAULTS.railStyle;
}

/**
 * Calcula la pausa humana adaptativa al cambiar de párrafo/bloque según el tipo
 * de bloque previo, su longitud en líneas y la puntuación final.
 */
function computeAdaptiveBlockPause(prevInfo, paceScale, pauseStyle) {
  const mult = PAUSE_MULTIPLIERS[pauseStyle] || PAUSE_MULTIPLIERS.natural;
  const info = prevInfo || {};
  const tag = String(info.tag || '').toUpperCase();
  const isHeading = /^H[1-6]$/.test(tag);
  const isQuote = tag === 'BLOCKQUOTE';
  const lines = Math.max(1, Number(info.lines) || 1);
  const endPunct = String(info.endPunct || '');

  let baseSec;
  if (isHeading) {
    baseSec = 0.36;
  } else if (lines <= 2) {
    baseSec = 0.56;
  } else if (lines <= 4) {
    baseSec = 0.78;
  } else {
    baseSec = 0.96;
  }

  if (/[?!]/.test(endPunct)) baseSec += 0.16;
  else if (isQuote) baseSec += 0.12;
  else if (endPunct === ':') baseSec -= 0.08;

  return Math.max(0.22, Math.min(1.65, baseSec * mult * (Number(paceScale) || 1)));
}

function sanitizeSettings(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const out = Object.assign({}, DEFAULTS);
  Object.keys(LIMITS).forEach(function (key) {
    const spec = LIMITS[key];
    const num = Number(source[key]);
    if (Number.isFinite(num)) {
      const stepped = Math.round((clamp(num, spec[0], spec[1]) - spec[0]) / spec[2]) * spec[2] + spec[0];
      out[key] = Math.round(clamp(stepped, spec[0], spec[1]) * 100) / 100;
    }
  });
  out.paperTone = (source.paperTone in PAPER_MODULES) ? source.paperTone : DEFAULTS.paperTone;
  out.paperTexture = PAPER_TEXTURES.indexOf(source.paperTexture) !== -1 ? source.paperTexture : DEFAULTS.paperTexture;
  out.pageLayout = PAGE_LAYOUTS.indexOf(source.pageLayout) !== -1 ? source.pageLayout : DEFAULTS.pageLayout;
  out.lightTemp = (source.lightTemp in LIGHT_TEMP_MODULES) ? source.lightTemp : DEFAULTS.lightTemp;
  out.hardwareMaterial = (source.hardwareMaterial in HARDWARE_MODULES) ? source.hardwareMaterial : DEFAULTS.hardwareMaterial;
  out.railStyle = normalizeRailStyle(source.railStyle);
  out.pauseStyle = PAUSE_STYLES.indexOf(source.pauseStyle) !== -1 ? source.pauseStyle : DEFAULTS.pauseStyle;
  out.fontFamily = FONTS.indexOf(source.fontFamily) !== -1 ? source.fontFamily : DEFAULTS.fontFamily;
  out.sweepMode = normalizeSweepMode(source.sweepMode);
  out.lampOn = typeof source.lampOn === 'boolean' ? source.lampOn : DEFAULTS.lampOn;
  out.dimToWarm = typeof source.dimToWarm === 'boolean' ? source.dimToWarm : DEFAULTS.dimToWarm;
  out.humanPauses = typeof source.humanPauses === 'boolean' ? source.humanPauses : DEFAULTS.humanPauses;
  out.bionicMode = typeof source.bionicMode === 'boolean' ? source.bionicMode : DEFAULTS.bionicMode;
  out.reducedMotion = typeof source.reducedMotion === 'boolean' ? source.reducedMotion : DEFAULTS.reducedMotion;
  out.autoHideBar = typeof source.autoHideBar === 'boolean' ? source.autoHideBar : DEFAULTS.autoHideBar;
  out.showButton = typeof source.showButton === 'boolean' ? source.showButton : DEFAULTS.showButton;
  out.clickSound = typeof source.clickSound === 'boolean' ? source.clickSound : DEFAULTS.clickSound;
  out.blockedHosts = Array.isArray(source.blockedHosts)
    ? Array.from(new Set(source.blockedHosts.map(normalizeHost).filter(Boolean)))
    : [];
  return out;
}

/**
 * Interpolación física Dim-to-Warm:
 * Al atenuar la intensidad por debajo del 90%, la lámpara calienta su espectro hacia 2000K-2700K
 * reduciendo progresivamente el estímulo melanópico (Brown et al., 2022).
 */
function computeEffectiveLightColor(lightTempKey, intensityPct, dimToWarm) {
  const base = LIGHT_TEMP_MODULES[lightTempKey] || LIGHT_TEMP_MODULES.neutral_white;
  const amber = LIGHT_TEMP_MODULES.amber;
  const pct = clamp(Number(intensityPct) || 90, 15, 140);

  if (!dimToWarm || pct >= 90 || lightTempKey === 'amber') {
    return {
      rgb: base.rgb,
      glowRgb: base.glowRgb,
      kelvin: base.kelvin
    };
  }

  const t = clamp((90 - pct) / 75, 0, 1) * 0.78;
  const mix = (a, b) => Math.round(a + (b - a) * t);
  const r = mix(base.rgbArr[0], amber.rgbArr[0]);
  const g = mix(base.rgbArr[1], amber.rgbArr[1]);
  const b = mix(base.rgbArr[2], amber.rgbArr[2]);
  const gr = mix(base.glowArr[0], amber.glowArr[0]);
  const gg = mix(base.glowArr[1], amber.glowArr[1]);
  const gb = mix(base.glowArr[2], amber.glowArr[2]);
  const kelvin = Math.round((base.kelvin + (amber.kelvin - base.kelvin) * t) / 50) * 50;

  return {
    rgb: `${r} ${g} ${b}`,
    glowRgb: `${gr} ${gg} ${gb}`,
    kelvin
  };
}

/**
 * Clasificación ergonómica honesta de contraste de entorno (ANSI/IES RP-1-20 & DIN EN 12464-1)
 */
function describeSurroundContrast(val) {
  const v = clamp(Number(val) || 45, 20, 100);
  const ratio = Math.round(1.6 + ((v - 20) / 80) * 8.4);
  if (ratio <= 3) return { ratio, text: `${ratio}:1 · Óptimo inmediato`, level: 'safe' };
  if (ratio <= 6) return { ratio, text: `${ratio}:1 · Enfoque medio`, level: 'mid' };
  return { ratio, text: `${ratio}:1 · Túnel nocturno`, level: 'high' };
}

/**
 * Calcula todos los parámetros ópticos del haz, la máscara de enfoque universal
 * (visible tanto en Día como en Nocturno y OLED Ámbar) y el sesgo parafoveal LTR/RTL.
 */
function computeOptics(settings, paper, isRtl) {
  const dirSign = isRtl ? -1 : 1;
  const gain = clamp((Number(settings.lampIntensity) || 90) / 100, 0.15, 1.40);

  // En papel oscuro/OLED usamos un resplandor muy sutil para mantener el máximo contraste
  // del texto claro sin generar franjas blanquecinas sobre el fondo oscuro.
  const realBoost = paper.isDarkPaper
    ? clamp(0.06 + Math.pow(gain, 0.75) * 0.10, 0.05, 0.18)
    : (paper.isLightStage ? 0.36 : 0.56) * Math.pow(gain, 1.28);

  // Atenuación física del papel claro al bajar el brillo; en papel oscuro atenuamos el texto si es muy bajo
  const paperDim = gain < 1.0
    ? (paper.isDarkPaper ? 0 : (1.0 - gain) * 0.44)
    : 0;

  const surround = clamp((Number(settings.surroundContrast) || 45) / 100, 0.20, 1.0);
  const surroundScale = 0.26 + surround * 1.04;
  const vigAlpha = clamp((1.05 - gain * 0.14) * surroundScale, 0.22, 1.25);

  // Opacidad del texto FUERA de la banda activa (funciona idéntico en OLED negro, nocturno y día)
  // surround=20% -> 0.60 (muy suave), surround=45% -> 0.44, surround=60% -> 0.34, surround=100% -> 0.14
  const focusDim = clamp(0.72 - surround * 0.58, 0.14, 0.62);
  const focusMid = clamp(focusDim + (1 - focusDim) * 0.48, 0.45, 0.84);

  // Halo dedicado de banda en papel oscuro/OLED: tenue y elegante tras la línea activa
  const darkBandGlow = paper.isDarkPaper
    ? clamp(0.05 + gain * 0.08, 0.05, 0.15)
    : 0;

  const slitGlow = clamp(paper.isDarkPaper ? Math.max(0.55, gain) : gain, 0.25, 1.35);

  const bias = clamp((Number(settings.parafovealBias) || 0) / 100, 0, 1);
  const soft = clamp((Number(settings.beamSoftness) || 0) / 100, 0, 1);
  const softDeg = Math.round(8 + soft * 22);

  const tiltDeg = Math.round(bias * 22) * dirSign;
  const leadPx = Math.round(bias * 58) * dirSign;

  const angForward = Math.min(82, Math.round(56 + bias * 12));
  const angBack = Math.max(32, Math.round(56 - bias * 16));
  const angRight = isRtl ? angBack : angForward;
  const angLeft = isRtl ? angForward : angBack;

  const ledLGain = isRtl ? (0.44 + bias * 0.18) : (0.44 - bias * 0.16);
  const ledRGain = isRtl ? (0.44 - bias * 0.16) : (0.44 + bias * 0.18);

  const bAng = 76;
  const lightColor = computeEffectiveLightColor(settings.lightTemp, settings.lampIntensity, settings.dimToWarm);

  const grainBoost = paper.isDarkPaper
    ? clamp((settings.textureStrength / 100) * 0.38 * gain, 0, 0.48)
    : clamp((settings.textureStrength / 100) * 0.48 * gain, 0, 0.55);

  return {
    isRtl: !!isRtl,
    dirSign,
    gain,
    lightColor,
    focusDim,
    darkBandGlow,
    vars: {
      '--light-boost': realBoost.toFixed(3),
      '--dark-band-glow': darkBandGlow.toFixed(3),
      '--paper-dim': paperDim.toFixed(3),
      '--surround-scale': surroundScale.toFixed(2),
      '--vig-alpha': vigAlpha.toFixed(2),
      '--focus-dim': focusDim.toFixed(3),
      '--focus-mid': focusMid.toFixed(3),
      '--slit-glow': slitGlow.toFixed(2),
      '--grain-boost': grainBoost.toFixed(3),
      '--light-rgb': lightColor.rgb,
      '--glow-rgb': lightColor.glowRgb,
      '--beam-tilt': tiltDeg + 'deg',
      '--lead-x': leadPx + 'px',
      '--led-l-gain': ledLGain.toFixed(2),
      '--led-r-gain': ledRGain.toFixed(2),
      '--slit-w': '32px',
      '--apex-drop': '22px',
      '--led-sep': '9px',
      '--ang-core': Math.round(angRight * 0.38) + 'deg',
      '--ang-mid': Math.round(angRight * 0.72) + 'deg',
      '--ang-edge': angRight + 'deg',
      '--ang-zero': Math.min(90, angRight + softDeg) + 'deg',
      '--ang-zero-l': (360 - Math.min(90, angLeft + softDeg)) + 'deg',
      '--ang-edge-l': (360 - angLeft) + 'deg',
      '--ang-mid-l': (360 - Math.round(angLeft * 0.72)) + 'deg',
      '--ang-core-l': (360 - Math.round(angLeft * 0.38)) + 'deg',
      '--band-core': '34deg',
      '--band-mid': '58deg',
      '--band-edge': bAng + 'deg',
      '--band-zero': Math.min(90, bAng + Math.round(softDeg * 0.6)) + 'deg',
      '--band-zero-l': (360 - Math.min(90, bAng + Math.round(softDeg * 0.6))) + 'deg',
      '--band-edge-l': (360 - bAng) + 'deg',
      '--band-mid-l': '302deg',
      '--band-core-l': '326deg',
      '--throat-alpha': (0.94 - soft * 0.50).toFixed(2),
      '--throat-w': Math.round(66 + soft * 98) + 'px',
      '--throat-h': Math.round(34 + soft * 46) + 'px',
      '--cone-alpha': (0.88 - soft * 0.30).toFixed(2),
      '--beam-spread': (1.32 + soft * 0.85).toFixed(2),
      '--baffle-soft': Math.round(5 + soft * 16) + 'px',
      '--vig-spread': (1.10 + soft * 0.74).toFixed(2)
    }
  };
}


  // === src/core/textures.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 2: MOTOR PROCEDURAL DE TEXTURAS 512×512 (0 PNG externos)
 * ------------------------------------------------------------------ */


const textureCache = new Map();

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePeriodicGrid(size, rand) {
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return g;
}

function samplePeriodic(grid, size, x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % size) + size) % size;
  const y0 = ((yi % size) + size) % size;
  const x1 = (x0 + 1) % size;
  const y1 = (y0 + 1) % size;
  const a = grid[y0 * size + x0];
  const b = grid[y0 * size + x1];
  const c = grid[y1 * size + x0];
  const d = grid[y1 * size + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * Genera mosaicos sin costuras de 512×512 para evitar repeticiones perceptibles
 * en pantallas 2K/4K, soportando algodón orgánico, verjurado editorial y lino fino.
 */
function getPaperTextureUrl(kind, isDark) {
  if (kind === 'none') return '';
  const cacheKey = kind + ':' + (isDark ? 'd' : 'l');
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);
  try {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const img = ctx.createImageData(size, size);
    const data = img.data;
    const seed = kind === 'laid' ? 918273 : (kind === 'linen' ? 517829 : 133742);
    const rand = mulberry32(seed);

    const coarse = makePeriodicGrid(16, rand);
    const mid = makePeriodicGrid(48, rand);
    const detail = makePeriodicGrid(128, rand);

    for (let y = 0; y < size; y++) {
      const laidH = (kind === 'laid' && (y % 14 === 0)) ? -13 : (kind === 'laid' && (y % 14 === 1) ? 8 : 0);
      const linenH = (kind === 'linen') ? Math.sin((y / size) * Math.PI * 128) * 6.5 : 0;

      for (let x = 0; x < size; x++) {
        const n1 = samplePeriodic(coarse, 16, x / 32, y / 32);
        const n2 = samplePeriodic(mid, 48, x / 10.6667, y / 10.6667);
        const n3 = samplePeriodic(detail, 128, x / 4, y / 4);
        const fine = rand();

        let weave = laidH;
        if (kind === 'laid' && (x % 64 === 0)) weave -= 5;
        if (kind === 'linen') {
          const linenV = Math.sin((x / size) * Math.PI * 128) * 6.5;
          weave = (linenH + linenV) * 0.65;
        }

        const v = (n1 * 0.36 + n2 * 0.30 + n3 * 0.20 + fine * 0.14) - 0.5;
        const base = isDark ? 142 : 124;
        const delta = Math.round(v * (isDark ? 40 : 50) + weave);
        const c = clamp(base + delta, 0, 255);
        const idx = (y * size + x) * 4;
        data[idx] = c;
        data[idx + 1] = c;
        data[idx + 2] = c;
        data[idx + 3] = clamp(Math.round(Math.abs(delta) * (isDark ? 0.52 : 0.70)), 0, 125);
      }
    }
    ctx.putImageData(img, 0, 0);

    // Microfibras orgánicas envolventes (seamless wrap)
    if (kind === 'cotton' || kind === 'laid') {
      ctx.lineWidth = 0.65;
      const fiberCount = kind === 'laid' ? 140 : 220;
      for (let i = 0; i < fiberCount; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = 6 + rand() * 14;
        const ang = rand() * Math.PI * 2;
        const dx = Math.cos(ang) * len;
        const dy = Math.sin(ang) * len;
        const cx = dx * 0.5 + (rand() - 0.5) * 4;
        const cy = dy * 0.5 + (rand() - 0.5) * 4;
        ctx.strokeStyle = rand() > 0.5
          ? (isDark ? 'rgba(255,255,255,0.032)' : 'rgba(255,255,255,0.14)')
          : (isDark ? 'rgba(0,0,0,0.075)' : 'rgba(40,34,26,0.055)');
        for (let ox = -size; ox <= size; ox += size) {
          for (let oy = -size; oy <= size; oy += size) {
            const x0 = x + ox;
            const y0 = y + oy;
            if (x0 < -20 || x0 > size + 20 || y0 < -20 || y0 > size + 20) continue;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(x0 + cx, y0 + cy, x0 + dx, y0 + dy);
            ctx.stroke();
          }
        }
      }
    }

    const url = canvas.toDataURL('image/png');
    textureCache.set(cacheKey, url);
    return url;
  } catch (_) {
    return '';
  }
}

function getMetalTextureUrl(kind) {
  if (textureCache.has(kind)) return textureCache.get(kind);
  try {
    const w = 256;
    const h = 48;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const img = ctx.createImageData(w, h);
    const data = img.data;
    const rand = mulberry32(kind === 'brushed_steel' ? 441122 : (kind === 'brushed_bronze' ? 773311 : 559900));

    if (kind === 'sandblasted_graphite') {
      for (let i = 0; i < data.length; i += 4) {
        const c = rand() > 0.5 ? 235 : 20;
        data[i] = c;
        data[i + 1] = c;
        data[i + 2] = c;
        data[i + 3] = Math.round(rand() * 22);
      }
    } else {
      for (let y = 0; y < h; y++) {
        let streak = (rand() - 0.5) * 2;
        for (let x = 0; x < w; x++) {
          streak = streak * 0.92 + (rand() - 0.5) * 0.25;
          const c = streak > 0 ? 255 : 15;
          const idx = (y * w + x) * 4;
          data[idx] = c;
          data[idx + 1] = c;
          data[idx + 2] = c;
          data[idx + 3] = clamp(Math.round(Math.abs(streak) * 44), 0, 52);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    const url = canvas.toDataURL('image/png');
    textureCache.set(kind, url);
    return url;
  } catch (_) {
    return '';
  }
}


  // === src/core/dom-utils.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 3: UTILIDADES DOM, TRUSTED TYPES, PORTAPAPELES Y DETECCIÓN RTL
 * ------------------------------------------------------------------ */

let ttPolicy = null;

function getTrustedPolicy() {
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

function setSafeHTML(target, html) {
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

function collapseSpace(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function normalizeForMatch(text) {
  return collapseSpace(text).toLowerCase().replace(/[\s"'“”‘’.,:;!?¡¿—–\-·•]+/g, '');
}

function normalizedPageKey() {
  try {
    const u = new URL(location.href);
    return u.origin + u.pathname + u.search;
  } catch (_) {
    return String(location.href || '').split('#')[0];
  }
}

function copyTextToClipboard(text, cb) {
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

function getShadowSelection(r) {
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
function detectTextDirectionFromText(text, explicitDir) {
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

function detectDocumentDirection(sourceEl, contentEl, title) {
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


  // === src/core/extractor.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 4: EXTRACCIÓN DE CONTENIDO (Shadow DOM, MathML, Tailwind)
 * ------------------------------------------------------------------ */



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

function extractDocument() {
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


  // === src/core/highlights.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 5: SUBRAYADOS PERSISTENTES Y SOPORTE MULTIBLOQUE ROBUSTO
 * ------------------------------------------------------------------ */



const BLOCK_BOUNDARY_RE = /^(P|DIV|H[1-6]|LI|BLOCKQUOTE|PRE|TR|TD|TH|DT|DD|FIGCAPTION|SECTION|ARTICLE|HEADER|FOOTER)$/i;

function createHighlightId() {
  return 'hl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function escapeHighlightId(hlId) {
  const raw = String(hlId || '');
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(raw);
  }
  return raw.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

function nearestBlockElement(node, stopRoot) {
  let cur = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
  while (cur && cur !== stopRoot) {
    if (BLOCK_BOUNDARY_RE.test(cur.tagName)) return cur;
    cur = cur.parentElement;
  }
  return stopRoot || null;
}

/**
 * Envuelve de forma segura un Range incluso cuando cruza múltiples párrafos,
 * etiquetas inline (<em>, <strong>, <a>) o bloques distintos, sin lanzar InvalidStateError.
 */
function wrapRangeWithMarks(range, hlId, contentRoot) {
  if (!range || range.collapsed || !contentRoot) return 0;

  const safeSel = 'mark.lf-hl[data-hl-id="' + escapeHighlightId(hlId) + '"]';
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
    if (tn.parentElement && tn.parentElement.closest(safeSel)) continue;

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
function buildHighlightAnchor(contentRoot, text, hlId) {
  const full = contentRoot ? (contentRoot.textContent || '') : '';
  const safeSel = 'mark.lf-hl[data-hl-id="' + escapeHighlightId(hlId) + '"]';
  const marks = contentRoot ? contentRoot.querySelectorAll(safeSel) : [];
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
 * Busca la mejor coincidencia de un subrayado dentro de una cadena indexada
 * (incluyendo separadores virtuales de espacio entre bloques).
 */
function matchHighlightInText(combined, item) {
  if (!combined || !item || !item.text) return null;
  const needle = collapseSpace(item.text);
  if (!needle) return null;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  try {
    const re = new RegExp(escaped, 'g');
    const candidates = [];
    let m;
    while ((m = re.exec(combined)) !== null) {
      candidates.push({ index: m.index, length: m[0].length });
      if (candidates.length >= 12) break;
      if (m[0].length === 0) re.lastIndex += 1;
    }
    if (candidates.length === 1) return candidates[0];
    if (candidates.length > 1) {
      let bestScore = -1;
      let best = candidates[0];
      candidates.forEach(function (cand) {
        const pre = collapseSpace(combined.slice(Math.max(0, cand.index - 48), cand.index));
        const suf = collapseSpace(combined.slice(cand.index + cand.length, cand.index + cand.length + 48));
        let score = 0;
        if (item.prefix && pre.endsWith(item.prefix.slice(-18))) score += 2;
        if (item.suffix && suf.startsWith(item.suffix.slice(0, 18))) score += 2;
        if (score > bestScore) { bestScore = score; best = cand; }
      });
      return best;
    }
  } catch (_) { /* regex inválida */ }
  return null;
}

/**
 * Construye una cadena con separadores virtuales de espacio entre bloques distintos
 * para que los subrayados multibloque se restauren fielmente.
 */
function buildBlockAwareTextIndex(segments) {
  const entries = [];
  let combined = '';
  let prevBlock = null;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const val = seg && typeof seg.text === 'string' ? seg.text : '';
    if (!val.length) continue;
    if (entries.length > 0 && prevBlock !== null && seg.block !== prevBlock && !/\s$/.test(combined) && !/^\s/.test(val)) {
      combined += ' ';
    }
    const start = combined.length;
    combined += val;
    entries.push({ node: seg.node, start: start, end: combined.length });
    prevBlock = seg.block;
  }
  return { entries: entries, combined: combined };
}

/**
 * Re-aplica en el DOM los subrayados guardados para la URL actual en una sola pasada O(N + M)
 * (envolviendo en orden inverso para no invalidar offsets previos).
 */
function restoreHighlightsInDOM(contentRoot, items) {
  if (!contentRoot || !Array.isArray(items) || !items.length) return;

  function collectTextIndex() {
    const segments = [];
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
      segments.push({ node: node, text: val, block: nearestBlockElement(node, contentRoot) });
    }
    return buildBlockAwareTextIndex(segments);
  }

  function findRangeForOffset(entries, startIdx, endIdx) {
    let startNode = null;
    let startOff = 0;
    let endNode = null;
    let endOff = 0;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (!startNode) {
        if (startIdx >= e.start && startIdx < e.end) {
          startNode = e.node;
          startOff = startIdx - e.start;
        } else if (startIdx < e.start && endIdx > e.start) {
          // startIdx cayó en un separador virtual entre bloques -> avanzar al primer carácter real
          startNode = e.node;
          startOff = 0;
        }
      }
      if (endIdx > e.start && endIdx <= e.end) {
        endNode = e.node;
        endOff = endIdx - e.start;
        break;
      } else if (endIdx > e.end) {
        endNode = e.node;
        endOff = e.end - e.start;
      }
    }
    if (!startNode || !endNode) return null;
    try {
      const range = document.createRange();
      range.setStart(startNode, startOff);
      range.setEnd(endNode, endOff);
      return range;
    } catch (_) {
      return null;
    }
  }

  const idxData = collectTextIndex();
  const planned = [];
  items.forEach(function (item) {
    const match = matchHighlightInText(idxData.combined, item);
    if (match) planned.push({ item: item, start: match.index, end: match.index + match.length });
  });

  // Orden inverso por posición para no desplazar nodos anteriores al hacer splitText()
  planned.sort(function (a, b) { return b.start - a.start; });

  planned.forEach(function (entry) {
    let range = findRangeForOffset(idxData.entries, entry.start, entry.end);
    if (!range || !range.startContainer.isConnected || !range.endContainer.isConnected) {
      // Fallback seguro si dos subrayados se solapaban
      const fresh = collectTextIndex();
      const m = matchHighlightInText(fresh.combined, entry.item);
      range = m ? findRangeForOffset(fresh.entries, m.index, m.index + m.length) : null;
    }
    if (range) wrapRangeWithMarks(range, entry.item.id, contentRoot);
  });
}

function unwrapHighlightMarks(contentRoot, hlId) {
  if (!contentRoot || !hlId) return;
  const safeSel = 'mark.lf-hl[data-hl-id="' + escapeHighlightId(hlId) + '"]';
  contentRoot.querySelectorAll(safeSel).forEach(function (mark) {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
  });
}

function loadPageHighlights(storage) {
  const map = storage.getValue(HIGHLIGHTS_KEY, {});
  if (!map || typeof map !== 'object') return [];
  const entry = map[normalizedPageKey()];
  if (!entry || !Array.isArray(entry.items)) return [];
  return entry.items.filter(function (it) { return it && typeof it.text === 'string' && it.text.trim(); });
}

function savePageHighlights(storage, items, docTitle) {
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

function formatHighlightsMarkdown(docTitle, url, items) {
  const lines = ['# ' + (docTitle || 'Notas de lectura'), 'Fuente: ' + (url || ''), ''];
  (items || []).forEach(function (item) {
    const text = typeof item === 'string' ? item : item.text;
    if (text) lines.push('> ' + collapseSpace(text), '');
  });
  return lines.join('\n').trim() + '\n';
}


  // === src/core/styles.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 6: HOJA DE ESTILOS AISLADA (Shadow DOM, Óptica + Dashboard)
 * ------------------------------------------------------------------ */


function buildReaderStyles() {
  return `
    :host { all: initial; }
    *, *::before, *::after { box-sizing: border-box; }

    .lf-root {
      --stage-bg: #101215;
      --paper: #f6f6f3;
      --ink: #121316;
      --ink-soft: rgba(18, 19, 22, 0.62);
      --rule: rgba(18, 19, 22, 0.16);
      --link: #1b4f9c;
      --code-bg: rgba(18, 19, 22, 0.06);
      --hl-bg: rgba(250, 204, 65, 0.36);
      --paper-edge: rgba(255, 255, 255, 0.68);
      --paper-shade: rgba(0, 0, 0, 0.08);
      --img-filter: none;
      --vig-rgb: 10 12 16;

      --light-rgb: 255 251 243;
      --glow-rgb: 236 240 248;
      --light-boost: 0.48;
      --grain-boost: 0.24;

      --accent: #cfd8e3;
      --accent-bright: #f4f8fc;
      --ui-line: rgba(207, 216, 227, 0.16);
      --ui-surface: rgba(16, 19, 25, 0.96);
      --ui-card: rgba(255, 255, 255, 0.045);
      --ui-card-hover: rgba(255, 255, 255, 0.09);
      --ui-text: #eef2f6;
      --ui-muted: #93a0ae;
      --bar-grad: linear-gradient(180deg, #eef3f7 0%, #c6cfd8 22%, #8e98a2 48%, #545d66 74%, #252a30 100%);
      --stop-grad: radial-gradient(circle at 34% 28%, #ffffff 0%, #cfd7df 26%, #7d8791 58%, #343a40 84%, #15181b 100%);
      --body-grad: linear-gradient(180deg, #8b95a0 0%, #555e67 20%, #2d3339 52%, #181c20 84%, #0c0e11 100%);
      --wheel-rim: #8a95a0;
      --wheel-tooth-a: #555f68;
      --wheel-tooth-b: #1c2024;
      --wheel-hub: radial-gradient(circle at 35% 28%, #ffffff 0%, #cfd8e3 30%, #838e99 60%, #3a4047 100%);
      --lever-grad: linear-gradient(180deg, #e2e8ef, #87929d 55%, #3d444b);
      --knob-grad: radial-gradient(circle at 35% 30%, #ffffff, #9da7b2 50%, #343a40);
      --rivet-color: #8d97a2;
      --ruler-color: rgba(207, 216, 227, 0.45);
      --metal-tex: none;
      --paper-tex: none;
      --tex-opacity: 0.35;

      --reading-font: ${FONT_STACKS.sans};
      --font-size: 20px;
      --leading: 1.85;
      --letter-spacing: 0em;
      --word-spacing: 0em;
      --para-spacing: 1.25em;
      --sheet-w: 66;
      --band-lines: 2;
      --pad-x: clamp(22px, 4.4vw, 58px);
      --sheet-top: 58px;
      --sheet-bottom: 22px;
      --line-h: 35px;
      --lamp-x: 50vw;
      --lamp-y: 58vh;
      --focus-y: 52vh;
      --clip-left: 0px;
      --clip-top: 58px;
      --sheet-px: 720px;
      --rail-px: 778px;
      --lamp-power: 1;
      --lamp-gain: 0.9;
      --paper-dim: 0;
      --vig-alpha: 0.85;
      --slit-glow: 0.9;
      --lamp-radius: 40;
      --ang-core: 20deg;
      --ang-mid: 39deg;
      --ang-edge: 56deg;
      --ang-zero: 71deg;
      --ang-zero-l: 289deg;
      --ang-edge-l: 304deg;
      --ang-mid-l: 321deg;
      --ang-core-l: 340deg;
      --band-core: 34deg;
      --band-mid: 58deg;
      --band-edge: 76deg;
      --band-zero: 88deg;
      --band-zero-l: 272deg;
      --band-edge-l: 284deg;
      --band-mid-l: 302deg;
      --band-core-l: 326deg;
      --throat-alpha: 0.64;
      --throat-w: 112px;
      --throat-h: 54px;
      --cone-alpha: 0.68;
      --beam-spread: 1.78;
      --baffle-soft: 12px;
      --vig-spread: 1.44;
      --slit-w: 30px;
      --apex-drop: 22px;
      --led-sep: 9px;
      --beam-tilt: 12deg;
      --lead-x: 32px;
      --surround-scale: 0.72;
      --focus-dim: 0.44;
      --focus-mid: 0.72;
      --dark-band-glow: 0;
      --wheel-rot: 0deg;
      --read-progress: 0;
      --led-l-gain: 0.34;
      --led-r-gain: 0.52;

      position: absolute;
      inset: 0;
      overflow: hidden;
      display: block;
      color: var(--ui-text);
      font-family: ${UI_SANS};
      font-size: 14px;
      background: var(--stage-bg);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      color-scheme: dark;
      isolation: isolate;
    }

    button, select, input { font: inherit; color: inherit; }
    button { -webkit-tap-highlight-color: transparent; }
    button:focus-visible, select:focus-visible, input:focus-visible, summary:focus-visible, a:focus-visible {
      outline: 2px solid var(--accent-bright);
      outline-offset: 2px;
    }
    svg { display: block; width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }

    /* ---------- Escenario ---------- */

    .lf-stage { position: absolute; inset: 0; overflow: hidden; isolation: isolate; background: var(--stage-bg); transition: background 0.28s ease; }

    .lf-ambient {
      position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: radial-gradient(ellipse 68% 60% at 50% 44%,
        rgb(var(--glow-rgb) / calc(0.11 * var(--lamp-gain) * var(--lamp-power))) 0%,
        transparent 74%);
      transition: opacity 0.35s ease;
    }
    .lf-root[data-light-stage="true"] .lf-ambient { opacity: 0; }

    .lf-column {
      position: absolute;
      top: var(--sheet-top);
      bottom: var(--sheet-bottom);
      left: 50%;
      width: min(calc(var(--sheet-w) * 1ch + var(--pad-x) * 2), calc(100vw - 24px));
      transform: translateX(-50%);
      font-family: var(--reading-font);
      font-size: var(--font-size);
      line-height: var(--leading);
    }

    /* ---------- Hoja de papel + Textura Procedural 512px ---------- */

    .lf-paper {
      z-index: 4;
      border-radius: 13px 13px 15px 15px;
      background: var(--paper);
      box-shadow: 0 24px 64px rgb(0 0 0 / 0.46), 0 0 0 1px var(--paper-edge);
      overflow: hidden;
      pointer-events: none;
      transition: background 0.25s ease;
    }
    .lf-root[data-light-stage="true"] .lf-paper {
      box-shadow: 0 12px 38px rgb(15 23 42 / 0.09), 0 0 0 1px rgb(15 23 42 / 0.08);
    }

    .lf-paper::before {
      content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none;
      background-image: var(--paper-tex); background-size: 512px 512px; background-repeat: repeat;
      opacity: var(--tex-opacity);
    }
    .lf-paper::after {
      content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--paper-shade) 0%, transparent 4.5%, transparent 95.5%, var(--paper-shade) 100%);
    }

    .lf-root[data-layout="infinite"] .lf-ambient { opacity: 0; }
    .lf-root[data-layout="infinite"] .lf-paper,
    .lf-root[data-layout="infinite"] .lf-paper-light,
    .lf-root[data-layout="infinite"] .lf-clip {
      top: 0; bottom: 0; left: 0; width: 100vw; transform: none; border-radius: 0; box-shadow: none;
    }
    .lf-root[data-layout="infinite"] .lf-paper::after { display: none; }
    .lf-root[data-layout="infinite"] .lf-track {
      max-width: min(calc(var(--sheet-w) * 1ch + var(--pad-x) * 2), 100vw);
      margin: 0 auto;
      padding: 76px var(--pad-x) 88px;
    }

    /* ---------- Óptica Direccional Real (z-index: 6, DEBAJO del texto) ---------- */

    .lf-paper-light {
      z-index: 6;
      border-radius: 13px 13px 15px 15px;
      overflow: hidden;
      pointer-events: none;
      contain: layout style paint;
      background: rgb(var(--vig-rgb) / calc(var(--paper-dim) * var(--lamp-power)));
      transition: background 0.18s ease;
    }

    .lf-light-spot, .lf-light-band, .lf-light-lectern, .lf-light-grain, .lf-dark-glow {
      position: absolute; inset: 0; pointer-events: none; opacity: 0;
      will-change: opacity;
      transition: opacity 0.26s ease;
    }

    .lf-paper-light {
      --emit-x: calc(var(--lamp-x) - var(--clip-left));
      --emit-y: calc(var(--lamp-y) - var(--clip-top) - 9px);
      --apex-y: calc(var(--emit-y) + var(--apex-drop));
      --fc: calc(var(--focus-y) - var(--clip-top));
    }

    /* Halo luminoso dedicado para modo Nocturno y OLED Ámbar: ilumina suavemente la banda activa sin deslumbrar */
    .lf-dark-glow {
      background:
        radial-gradient(
          ellipse 92% calc(var(--line-h) * (var(--band-lines) * 1.45 + 2.2)) at calc(var(--emit-x) + var(--lead-x) * 0.35) var(--fc),
          rgb(var(--light-rgb) / calc(var(--dark-band-glow) * 1.15)) 0%,
          rgb(var(--glow-rgb) / calc(var(--dark-band-glow) * 0.52)) 44%,
          transparent 84%
        ),
        linear-gradient(180deg,
          transparent max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.9 + 1.2))),
          rgb(var(--light-rgb) / calc(var(--dark-band-glow) * 0.55)) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.45))),
          rgb(var(--light-rgb) / calc(var(--dark-band-glow) * 0.78)) var(--fc),
          rgb(var(--light-rgb) / calc(var(--dark-band-glow) * 0.42)) calc(var(--fc) + var(--line-h) * (var(--band-lines) * 0.55)),
          transparent calc(var(--fc) + var(--line-h) * (var(--band-lines) * 0.9 + 1.4))
        );
    }
    .lf-root[data-dark-paper="true"][data-lamp="on"] .lf-dark-glow {
      opacity: var(--lamp-power);
    }

    /* Interacción física Luz × Grano de Papel: resalta la fibra exactamente dentro del haz */
    .lf-light-grain {
      background-image: var(--paper-tex);
      background-size: 512px 512px;
      background-repeat: repeat;
      mix-blend-mode: soft-light;
      -webkit-mask-image: radial-gradient(
        ellipse 96% calc(var(--line-h) * (var(--band-lines) * 2.2 + 3.2)) at calc(var(--emit-x) + var(--lead-x) * 0.5) calc(var(--emit-y) - var(--line-h) * 0.5),
        #000 0%, rgba(0, 0, 0, 0.7) 42%, transparent 88%
      );
      mask-image: radial-gradient(
        ellipse 96% calc(var(--line-h) * (var(--band-lines) * 2.2 + 3.2)) at calc(var(--emit-x) + var(--lead-x) * 0.5) calc(var(--emit-y) - var(--line-h) * 0.5),
        #000 0%, rgba(0, 0, 0, 0.7) 42%, transparent 88%
      );
    }
    .lf-root[data-lamp="on"] .lf-light-grain {
      opacity: calc(var(--grain-boost) * var(--lamp-power));
    }

    /* 1) Matriz óptica asimétrica de 3 micro-LEDs (LTR y RTL automático) */
    .lf-light-spot {
      background:
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.60) calc(var(--throat-h) * 0.88) at calc(var(--emit-x) - var(--led-sep)) calc(var(--emit-y) - 4px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * var(--led-l-gain))) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * var(--led-l-gain) * 0.40)) 52%,
          transparent 100%
        ),
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.68) calc(var(--throat-h) * 0.98) at calc(var(--emit-x) + var(--lead-x) * 0.25) calc(var(--emit-y) - 5px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.46)) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.20)) 52%,
          transparent 100%
        ),
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.78) calc(var(--throat-h) * 0.98) at calc(var(--emit-x) + var(--led-sep) + var(--lead-x) * 0.55) calc(var(--emit-y) - 5px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * var(--led-r-gain))) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * var(--led-r-gain) * 0.42)) 54%,
          transparent 100%
        ),
        conic-gradient(
          from var(--beam-tilt) at var(--emit-x) var(--apex-y),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha))) 0deg,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.86)) var(--ang-core),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.48)) var(--ang-mid),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.14)) var(--ang-edge),
          transparent var(--ang-zero),
          transparent var(--ang-zero-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.14)) var(--ang-edge-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.48)) var(--ang-mid-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.86)) var(--ang-core-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha))) 360deg
        );
      -webkit-mask-image:
        linear-gradient(180deg, #000 0%, #000 calc(var(--emit-y) - 4px), rgba(0,0,0,0.42) calc(var(--emit-y) + 2px), transparent calc(var(--emit-y) + var(--baffle-soft))),
        radial-gradient(ellipse calc(52vmin * var(--beam-spread) * 0.84) calc(var(--lamp-radius) * var(--beam-spread) * 0.72vmin) at calc(var(--emit-x) + var(--lead-x)) var(--emit-y), #000 0%, rgba(0,0,0,0.88) 30%, rgba(0,0,0,0.44) 60%, rgba(0,0,0,0.10) 85%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(180deg, #000 0%, #000 calc(var(--emit-y) - 4px), rgba(0,0,0,0.42) calc(var(--emit-y) + 2px), transparent calc(var(--emit-y) + var(--baffle-soft))),
        radial-gradient(ellipse calc(52vmin * var(--beam-spread) * 0.84) calc(var(--lamp-radius) * var(--beam-spread) * 0.72vmin) at calc(var(--emit-x) + var(--lead-x)) var(--emit-y), #000 0%, rgba(0,0,0,0.88) 30%, rgba(0,0,0,0.44) 60%, rgba(0,0,0,0.10) 85%, transparent 100%);
      mask-composite: intersect;
    }

    /* 2) Difusor Opalino Gran Angular (Banda) */
    .lf-light-band {
      background:
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.70) calc(var(--throat-h) * 0.92) at calc(var(--emit-x) - var(--led-sep)) calc(var(--emit-y) - 4px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.42)) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.14)) 54%,
          transparent 100%
        ),
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.76) calc(var(--throat-h) * 0.98) at var(--emit-x) calc(var(--emit-y) - 5px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.46)) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.16)) 54%,
          transparent 100%
        ),
        radial-gradient(
          ellipse calc(var(--throat-w) * 0.70) calc(var(--throat-h) * 0.92) at calc(var(--emit-x) + var(--led-sep)) calc(var(--emit-y) - 4px),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.42)) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--throat-alpha) * 0.14)) 54%,
          transparent 100%
        ),
        conic-gradient(
          from 0deg at var(--emit-x) var(--apex-y),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.90)) 0deg,
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.80)) var(--band-core),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.46)) var(--band-mid),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.13)) var(--band-edge),
          transparent var(--band-zero),
          transparent var(--band-zero-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.13)) var(--band-edge-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.46)) var(--band-mid-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.80)) var(--band-core-l),
          rgb(var(--light-rgb) / calc(var(--light-boost) * var(--cone-alpha) * 0.90)) 360deg
        );
      -webkit-mask-image:
        linear-gradient(180deg, #000 0%, #000 calc(var(--emit-y) - 4px), rgba(0,0,0,0.42) calc(var(--emit-y) + 2px), transparent calc(var(--emit-y) + var(--baffle-soft))),
        radial-gradient(ellipse 118% calc(var(--line-h) * (var(--band-lines) * 2.3 + 3.4)) at var(--emit-x) var(--emit-y), #000 0%, rgba(0,0,0,0.88) 36%, rgba(0,0,0,0.38) 68%, rgba(0,0,0,0.08) 89%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(180deg, #000 0%, #000 calc(var(--emit-y) - 4px), rgba(0,0,0,0.42) calc(var(--emit-y) + 2px), transparent calc(var(--emit-y) + var(--baffle-soft))),
        radial-gradient(ellipse 118% calc(var(--line-h) * (var(--band-lines) * 2.3 + 3.4)) at var(--emit-x) var(--emit-y), #000 0%, rgba(0,0,0,0.88) 36%, rgba(0,0,0,0.38) 68%, rgba(0,0,0,0.08) 89%, transparent 100%);
      mask-composite: intersect;
    }

    .lf-root[data-rail="hidden"] .lf-light-spot {
      background: radial-gradient(
        ellipse calc(44vmin * var(--beam-spread) * 0.72) calc(var(--line-h) * (var(--band-lines) * 1.45 + 1.8))
        at calc(var(--emit-x) + var(--lead-x) * 0.45) var(--fc),
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.92)) 0%,
        rgb(var(--glow-rgb) / calc(var(--light-boost) * 0.42)) 48%,
        transparent 88%
      );
      -webkit-mask-image: none;
      mask-image: none;
    }

    .lf-root[data-rail="hidden"] .lf-light-band {
      background: linear-gradient(180deg,
        transparent max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 1.1 + 1.1))),
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.65)) max(0px, calc(var(--fc) - var(--line-h) * 0.45)),
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.85)) calc(var(--fc) + var(--line-h) * 0.45),
        transparent calc(var(--fc) + var(--line-h) * (var(--band-lines) * 1.1 + 1.1))
      );
      -webkit-mask-image: none;
      mask-image: none;
    }

    .lf-root[data-rail="top_bar"] .lf-light-spot,
    .lf-root[data-rail="top_bar"] .lf-light-band {
      background:
        linear-gradient(180deg,
          rgb(var(--light-rgb) / calc(var(--light-boost) * 0.24)) 0%,
          rgb(var(--light-rgb) / calc(var(--light-boost) * 0.14)) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.9 + 0.9))),
          rgb(var(--light-rgb) / calc(var(--light-boost) * 0.90)) max(0px, calc(var(--fc) - var(--line-h) * 0.42)),
          rgb(var(--light-rgb) / calc(var(--light-boost) * 0.94)) calc(var(--fc) + var(--line-h) * 0.46),
          transparent calc(var(--fc) + var(--line-h) * 1.15)
        );
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
    }

    .lf-light-lectern {
      background: conic-gradient(
        from 180deg at 50% -2%,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 1.0)) 0deg,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.74)) 34deg,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.25)) 62deg,
        transparent 80deg,
        transparent 280deg,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.25)) 298deg,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 0.74)) 326deg,
        rgb(var(--light-rgb) / calc(var(--light-boost) * 1.0)) 360deg
      );
      -webkit-mask-image: radial-gradient(ellipse 115% 88% at 50% -2%, #000 0%, rgba(0,0,0,0.82) 34%, rgba(0,0,0,0.34) 68%, transparent 100%);
      mask-image: radial-gradient(ellipse 115% 88% at 50% -2%, #000 0%, rgba(0,0,0,0.82) 34%, rgba(0,0,0,0.34) 68%, transparent 100%);
    }

    .lf-root[data-lamp="on"][data-mode="sweep"] .lf-light-spot,
    .lf-root[data-lamp="on"][data-mode="pointer"] .lf-light-spot { opacity: var(--lamp-power); }

    .lf-root[data-lamp="on"][data-mode="band"] .lf-light-band { opacity: var(--lamp-power); }

    .lf-root[data-lamp="on"][data-mode="paragraph"] .lf-light-lectern { opacity: var(--lamp-power); }

    /* En papel oscuro/OLED evitamos doble apilado de blanco tras texto blanco: .lf-dark-glow lleva la luz suave */
    .lf-root[data-dark-paper="true"][data-lamp="on"] .lf-light-spot,
    .lf-root[data-dark-paper="true"][data-lamp="on"] .lf-light-band {
      opacity: calc(0.32 * var(--lamp-power));
    }

    /* ---------- Penumbra Calibrada para Papeles Claros (debajo del texto) ---------- */

    .lf-vignette-spot, .lf-vignette-band {
      position: absolute; inset: 0; pointer-events: none; opacity: 0;
      will-change: opacity;
      transition: opacity 0.28s ease;
    }

    .lf-vignette-spot {
      background:
        linear-gradient(180deg,
          rgb(var(--vig-rgb) / 0.44) 0%,
          rgb(var(--vig-rgb) / 0.18) max(0px, calc(var(--emit-y) - var(--lamp-radius) * 0.84vmin)),
          rgb(var(--vig-rgb) / 0.03) max(0px, calc(var(--emit-y) - var(--lamp-radius) * 0.42vmin)),
          rgb(var(--vig-rgb) / 0) calc(var(--emit-y) - 8px),
          rgb(var(--vig-rgb) / 0.22) calc(var(--emit-y) + 5px),
          rgb(var(--vig-rgb) / 0.38) calc(var(--emit-y) + 22px),
          rgb(var(--vig-rgb) / 0.46) 100%
        ),
        radial-gradient(
          ellipse calc(48vmin * var(--vig-spread) * 0.86) calc(var(--lamp-radius) * var(--vig-spread) * 0.82vmin)
          at calc(var(--emit-x) + var(--lead-x)) calc(var(--emit-y) - var(--line-h) * 0.9),
          rgb(var(--vig-rgb) / 0) 0%,
          rgb(var(--vig-rgb) / 0) 34%,
          rgb(var(--vig-rgb) / 0.13) 62%,
          rgb(var(--vig-rgb) / 0.28) 86%,
          rgb(var(--vig-rgb) / 0.34) 100%
        );
    }

    .lf-root[data-rail="hidden"] .lf-vignette-spot,
    .lf-root[data-rail="top_bar"] .lf-vignette-spot {
      background:
        linear-gradient(180deg,
          rgb(var(--vig-rgb) / 0.34) 0%,
          rgb(var(--vig-rgb) / 0.12) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.8 + 1.4))),
          rgb(var(--vig-rgb) / 0) max(0px, calc(var(--fc) - var(--line-h) * 0.65)),
          rgb(var(--vig-rgb) / 0) calc(var(--fc) + var(--line-h) * 0.65),
          rgb(var(--vig-rgb) / 0.14) calc(var(--fc) + var(--line-h) * (var(--band-lines) * 0.8 + 1.4)),
          rgb(var(--vig-rgb) / 0.36) 100%
        ),
        radial-gradient(
          ellipse calc(48vmin * var(--vig-spread) * 0.86) calc(var(--line-h) * (var(--band-lines) * 1.8 + 2.4))
          at calc(var(--emit-x) + var(--lead-x) * 0.45) var(--fc),
          rgb(var(--vig-rgb) / 0) 0%,
          rgb(var(--vig-rgb) / 0) 36%,
          rgb(var(--vig-rgb) / 0.14) 70%,
          rgb(var(--vig-rgb) / 0.26) 100%
        );
    }

    .lf-vignette-band {
      background:
        linear-gradient(180deg,
          rgb(var(--vig-rgb) / 0.34) 0%,
          rgb(var(--vig-rgb) / 0.14) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 1.15 + 1.8))),
          rgb(var(--vig-rgb) / 0.02) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.72))),
          rgb(var(--vig-rgb) / 0) calc(var(--emit-y) - 10px),
          rgb(var(--vig-rgb) / 0.14) calc(var(--emit-y) + 5px),
          rgb(var(--vig-rgb) / 0.28) calc(var(--emit-y) + 24px),
          rgb(var(--vig-rgb) / 0.36) 100%
        );
    }

    .lf-root[data-rail="top_bar"] .lf-vignette-band,
    .lf-root[data-rail="hidden"] .lf-vignette-band {
      background: linear-gradient(180deg,
        rgb(var(--vig-rgb) / 0.34) 0%,
        rgb(var(--vig-rgb) / 0.14) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.72 + 1.4))),
        rgb(var(--vig-rgb) / 0) max(0px, calc(var(--fc) - var(--line-h) * (var(--band-lines) * 0.54 + 0.2))),
        rgb(var(--vig-rgb) / 0) calc(var(--fc) + var(--line-h) * (var(--band-lines) * 0.54 + 0.2)),
        rgb(var(--vig-rgb) / 0.16) calc(var(--fc) + var(--line-h) * (var(--band-lines) * 0.72 + 1.4)),
        rgb(var(--vig-rgb) / 0.38) 100%
      );
    }

    .lf-root[data-lamp="on"][data-mode="sweep"] .lf-vignette-spot,
    .lf-root[data-lamp="on"][data-mode="pointer"] .lf-vignette-spot { opacity: var(--vig-alpha); }

    .lf-root[data-lamp="on"][data-mode="band"] .lf-vignette-band { opacity: var(--vig-alpha); }

    /* En modo día puro: viñeta suave para no ensuciar el blanco (la máscara de .lf-clip aporta el enfoque) */
    .lf-root[data-light-stage="true"][data-lamp="on"] .lf-vignette-spot,
    .lf-root[data-light-stage="true"][data-lamp="on"] .lf-vignette-band { opacity: calc(0.18 * var(--surround-scale)); }

    /* En papel oscuro/OLED la viñeta negra sobre negro no aporta nada: la sustituimos por .lf-dark-glow + máscara de .lf-clip */
    .lf-root[data-dark-paper="true"] .lf-vignette-spot,
    .lf-root[data-dark-paper="true"] .lf-vignette-band { opacity: 0 !important; }

    /* ---------- Texto, Máscara Universal de Enfoque, WCAG 2.1 y MathML (z-index: 10) ---------- */

    .lf-clip {
      z-index: 10; overflow: hidden; border-radius: 13px 13px 15px 15px; pointer-events: none;
      --fc: calc(var(--focus-y) - var(--clip-top));
      --band-half: calc(var(--line-h) * (var(--band-lines) * 0.56 + 0.16));
      --band-fade: calc(var(--line-h) * 2.1);
    }

    /* Máscara óptica directa sobre el texto: funciona con nitidez perfecta en OLED negro, Nocturno y Día */
    .lf-root[data-lamp="on"][data-mode="band"] .lf-clip,
    .lf-root[data-lamp="on"][data-mode="sweep"] .lf-clip,
    .lf-root[data-lamp="on"][data-mode="pointer"] .lf-clip {
      -webkit-mask-image: linear-gradient(180deg,
        rgb(0 0 0 / var(--focus-dim)) 0%,
        rgb(0 0 0 / var(--focus-dim)) max(0px, calc(var(--fc) - var(--band-half) - var(--band-fade))),
        rgb(0 0 0 / var(--focus-mid)) max(0px, calc(var(--fc) - var(--band-half) - var(--band-fade) * 0.45)),
        #000 max(0px, calc(var(--fc) - var(--band-half))),
        #000 calc(var(--fc) + var(--band-half)),
        rgb(0 0 0 / var(--focus-mid)) calc(var(--fc) + var(--band-half) + var(--band-fade) * 0.45),
        rgb(0 0 0 / var(--focus-dim)) calc(var(--fc) + var(--band-half) + var(--band-fade)),
        rgb(0 0 0 / var(--focus-dim)) 100%
      );
      mask-image: linear-gradient(180deg,
        rgb(0 0 0 / var(--focus-dim)) 0%,
        rgb(0 0 0 / var(--focus-dim)) max(0px, calc(var(--fc) - var(--band-half) - var(--band-fade))),
        rgb(0 0 0 / var(--focus-mid)) max(0px, calc(var(--fc) - var(--band-half) - var(--band-fade) * 0.45)),
        #000 max(0px, calc(var(--fc) - var(--band-half))),
        #000 calc(var(--fc) + var(--band-half)),
        rgb(0 0 0 / var(--focus-mid)) calc(var(--fc) + var(--band-half) + var(--band-fade) * 0.45),
        rgb(0 0 0 / var(--focus-dim)) calc(var(--fc) + var(--band-half) + var(--band-fade)),
        rgb(0 0 0 / var(--focus-dim)) 100%
      );
    }

    .lf-track {
      position: relative; width: 100%; padding: 48px var(--pad-x) 88px;
      transform: translateY(0px);
      pointer-events: auto; user-select: text; -webkit-user-select: text; color: var(--ink);
    }
    .lf-root[data-dir="rtl"] .lf-track { direction: rtl; text-align: right; }
    .lf-root[data-dir="rtl"] .lf-kicker,
    .lf-root[data-dir="rtl"] .lf-doc-meta { direction: ltr; justify-content: flex-end; }

    .lf-doc-head { margin-bottom: 2em; }
    .lf-kicker {
      display: flex; align-items: center; gap: 0.7em; margin: 0 0 1.15em;
      font-family: ${UI_MONO}; font-size: 0.56em; line-height: 1.4; letter-spacing: 0.16em; text-transform: uppercase;
      color: var(--ink-soft); font-weight: 700;
    }
    .lf-kicker::before { content: ""; width: 1.6em; height: 1px; background: currentColor; opacity: 0.6; flex: none; }
    .lf-kicker .lf-kicker-tag { padding: 0.22em 0.52em; border: 1px solid var(--rule); border-radius: 4px; letter-spacing: 0.1em; }
    .lf-rtl-badge { padding: 0.2em 0.5em; border-radius: 4px; background: var(--code-bg); border: 1px solid var(--rule); display: none; }
    .lf-root[data-dir="rtl"] .lf-rtl-badge { display: inline-block; }

    .lf-title {
      margin: 0 0 0.42em; font-family: var(--reading-font); font-size: 1.68em; line-height: 1.24; font-weight: 700;
      letter-spacing: -0.02em; color: var(--ink); text-wrap: balance; overflow-wrap: anywhere;
    }
    .lf-doc-meta {
      display: flex; flex-wrap: wrap; gap: 0.35em 0.9em; align-items: center;
      margin: 0; padding: 0.75em 0 0; border-top: 1px solid var(--rule);
      font-family: ${UI_MONO}; font-size: 0.58em; line-height: 1.5; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-soft);
    }
    .lf-doc-meta span + span::before { content: "·"; margin-inline-end: 0.9em; opacity: 0.55; }

    .lf-content {
      overflow-wrap: break-word; word-break: break-word; cursor: text;
      letter-spacing: var(--letter-spacing);
      word-spacing: var(--word-spacing);
    }
    .lf-content > :first-child { margin-top: 0; }
    .lf-content > :last-child { margin-bottom: 0; }
    .lf-content p { margin: 0 0 var(--para-spacing); orphans: 3; widows: 3; }
    .lf-content h1, .lf-content h2, .lf-content h3, .lf-content h4, .lf-content h5, .lf-content h6 {
      margin: 1.65em 0 0.6em; font-weight: 700; line-height: 1.32; letter-spacing: -0.015em; color: var(--ink); text-wrap: balance;
    }
    .lf-content h1 { font-size: 1.4em; } .lf-content h2 { font-size: 1.24em; } .lf-content h3 { font-size: 1.09em; }
    .lf-content a, .lf-content a:visited { color: var(--link); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; text-decoration-color: color-mix(in srgb, var(--link) 42%, transparent); transition: color 0.15s ease, text-decoration-color 0.15s ease; }
    .lf-content a:hover { text-decoration-color: currentColor; }
    .lf-content strong, .lf-content b { font-weight: 700; }
    .lf-content em, .lf-content i, .lf-content cite { font-style: italic; }
    .lf-content mark { background: var(--hl-bg); color: var(--ink); padding: 0.04em 0.16em; border-radius: 3px; }
    .lf-content mark.lf-hl { box-shadow: inset 0 -1.5px 0 rgba(212, 148, 36, 0.62); }
    .lf-content mark.lf-find { background: rgba(96, 165, 250, 0.34); color: var(--ink); border-radius: 2px; }
    .lf-content mark.lf-find.is-current { background: rgba(250, 204, 21, 0.72); color: #111; box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.45); }
    .lf-bio { font-weight: 700; }
    .lf-content blockquote { margin: 1.35em 0; padding: 0.15em 0 0.15em 1.05em; border-inline-start: 2.5px solid var(--ink-soft); font-style: italic; color: var(--ink); }
    .lf-content ul, .lf-content ol { margin: 0 0 var(--para-spacing); padding-inline-start: 1.55em; }
    .lf-content li { margin: 0 0 0.42em; }
    .lf-content li::marker { color: var(--ink-soft); font-weight: 700; }
    .lf-content pre {
      margin: 1.35em 0; padding: 0.85em 1em; background: var(--code-bg); border: 1px solid var(--rule); border-radius: 6px;
      font-family: ${UI_MONO}; font-size: 0.84em; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;
      letter-spacing: 0; word-spacing: 0; direction: ltr; text-align: left;
    }
    .lf-content pre code { background: none; padding: 0; font-size: 1em; }
    .lf-content code, .lf-content kbd, .lf-content samp { font-family: ${UI_MONO}; font-size: 0.88em; background: var(--code-bg); border-radius: 3px; padding: 0.08em 0.28em; letter-spacing: 0; word-spacing: 0; }
    .lf-content math { font-size: 1.04em; letter-spacing: 0; word-spacing: 0; color: var(--ink); }
    .lf-content math[display="block"] { display: block; margin: 1.2em auto; overflow-x: auto; padding: 0.4em 0; }
    .lf-content hr { border: 0; margin: 2em auto; text-align: center; }
    .lf-content hr::after { content: "·  ·  ·"; letter-spacing: 0.35em; color: var(--ink-soft); }
    .lf-content figure { margin: 1.6em 0; }
    .lf-content img { display: block; max-width: 100%; height: auto; margin: 1.4em auto 0.7em; border-radius: 6px; filter: var(--img-filter); box-shadow: 0 4px 16px rgb(0 0 0 / 0.16); }
    .lf-content figcaption { margin-top: 0.6em; font-size: 0.68em; line-height: 1.5; text-align: center; color: var(--ink-soft); font-style: italic; }
    .lf-content table { width: 100%; margin: 1.4em 0; border-collapse: collapse; font-size: 0.78em; line-height: 1.5; display: block; overflow-x: auto; }
    .lf-content th, .lf-content td { padding: 0.5em 0.65em; border: 1px solid var(--rule); text-align: start; vertical-align: top; }
    .lf-content th { font-weight: 700; background: var(--code-bg); }

    .lf-content > * { opacity: 1; transition: opacity 0.22s ease; }
    .lf-root[data-lamp="on"][data-mode="paragraph"] .lf-content > * { opacity: var(--focus-dim); }
    .lf-root[data-lamp="on"][data-mode="paragraph"] .lf-content > .lf-active-block { opacity: 1; }
    .lf-root[data-lamp="off"] .lf-content > * { opacity: 1 !important; }
    .lf-content > .lf-tts-block {
      border-inline-start: 3px solid rgb(var(--glow-rgb) / 0.78);
      padding-inline-start: 0.75em;
      margin-inline-start: -0.75em;
      border-radius: 2px;
      opacity: 1 !important;
    }

    .lf-endmark {
      margin: 3.2em 0 0; padding-top: 1.4em; border-top: 1px solid var(--rule);
      font-family: ${UI_MONO}; text-align: center; font-size: 0.58em; letter-spacing: 0.26em; text-transform: uppercase; color: var(--ink-soft);
    }
    .lf-empty { margin: 2em 0; padding: 1.4em 1.25em; border: 1px dashed var(--rule); border-radius: 8px; font-size: 0.84em; color: var(--ink-soft); }

    /* ---------- Módulo Hardware Mejorado (Atril, Regleta Acrílica, Carro Cinético) ---------- */

    .lf-topbar-lamp {
      position: absolute; top: calc(var(--sheet-top) - 4px); left: 50%;
      width: min(calc(var(--sheet-px) + 28px), calc(100vw - 24px));
      height: 11px; transform: translateX(-50%); z-index: 34; border-radius: 999px;
      background: var(--bar-grad);
      box-shadow: 0 5px 14px rgb(0 0 0 / 0.45), 0 2px 4px rgb(0 0 0 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.38);
      pointer-events: auto; cursor: pointer; overflow: hidden; display: none; border: 0; padding: 0;
    }
    .lf-topbar-lamp::before { content: ""; position: absolute; inset: 0; background-image: var(--metal-tex); background-size: 256px 48px; opacity: 0.7; }
    .lf-topbar-lamp::after {
      content: ""; position: absolute; top: 0; bottom: 0; width: 120px; left: 0;
      transform: translate3d(calc(var(--lamp-x) - var(--clip-left) - 46px), 0, 0);
      background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.42), transparent);
      opacity: calc(0.25 + 0.75 * var(--lamp-power));
    }
    .lf-topbar-lamp-slit {
      position: absolute; left: 10%; right: 10%; bottom: 0; height: 2px; border-radius: 99px;
      background: rgb(var(--light-rgb) / calc(0.88 * var(--lamp-power)));
      box-shadow: 0 2px 12px 2px rgb(var(--glow-rgb) / calc(0.70 * var(--lamp-power)));
    }
    .lf-root[data-rail="top_bar"] .lf-topbar-lamp { display: block; }

    .lf-rail {
      position: absolute; left: 50%; top: var(--lamp-y); z-index: 32;
      width: var(--rail-px); height: 0; transform: translateX(-50%); pointer-events: none; display: none;
    }
    .lf-rail-bar {
      position: absolute; left: 0; right: 0; top: 0; height: 3.5px; transform: translateY(-50%);
      border-radius: 999px; background: var(--bar-grad); overflow: hidden;
      box-shadow: 0 3px 8px -1px rgb(0 0 0 / 0.44), 0 1px 1px rgb(0 0 0 / 0.26), inset 0 1px 0 rgb(255 255 255 / 0.56), inset 0 -1px 0 rgb(0 0 0 / 0.40);
    }
    .lf-rail-bar::before { content: ""; position: absolute; inset: 0; background-image: var(--metal-tex); background-size: 256px 48px; opacity: 0.72; }
    .lf-rail-bar::after {
      content: ""; position: absolute; left: 16px; right: 16px; top: 50%; height: 1px;
      background: repeating-linear-gradient(90deg, rgb(15 15 18 / 0.36) 0 1px, transparent 1px 12px);
      opacity: 0.55;
    }
    /* Filamento de progreso integrado en el eje metálico (visible aunque la barra superior se oculte) */
    .lf-rail-progress {
      position: absolute; left: 8px; right: 8px; top: 0; height: 1.5px; z-index: 2;
      border-radius: 99px;
      background: rgb(var(--light-rgb) / calc(0.45 + 0.45 * var(--lamp-power)));
      box-shadow: 0 0 6px rgb(var(--glow-rgb) / 0.55);
      transform-origin: 0 50%;
      transform: scaleX(var(--read-progress));
      transition: transform 0.2s linear;
    }
    .lf-stop {
      position: absolute; top: 0; width: 14px; height: 14px; transform: translateY(-50%); border-radius: 50%;
      background: var(--stop-grad);
      box-shadow: 0 2px 6px rgb(0 0 0 / 0.50), inset 0 1px 1px rgb(255 255 255 / 0.38), 0 0 0 1px rgb(0 0 0 / 0.42);
    }
    .lf-stop::after {
      content: ""; position: absolute; inset: 4px; border-radius: 50%;
      border: 1px solid rgb(15 15 18 / 0.52);
      background: linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.45) 50%, rgba(255,255,255,0.2) 100%);
    }
    .lf-stop-left { left: -7px; }
    .lf-stop-right { right: -7px; }

    .lf-needle {
      position: absolute; left: 0; top: 0; z-index: 8; pointer-events: none; display: none;
      width: 1.5px; height: max(8px, calc(var(--line-h) * 0.34));
      transform: translate3d(calc(var(--lamp-x) - 0.75px), calc(var(--lamp-y) - 100% - 7px), 0);
      background: linear-gradient(180deg, transparent 0%, var(--accent) 100%);
      opacity: calc(0.22 + 0.52 * var(--lamp-power));
    }
    .lf-needle::before {
      content: ""; position: absolute; left: 50%; top: -3px; width: 5px; height: 5px;
      transform: translateX(-50%) rotate(45deg); background: var(--accent-bright); border-radius: 1px;
    }

    .lf-carriage {
      position: absolute; left: 0; top: 0; z-index: 45;
      width: 72px; height: 14px; padding: 0; border: 0; margin: 0; border-radius: 7px;
      background: transparent; cursor: pointer; pointer-events: auto;
      transform: translate3d(calc(var(--lamp-x) - 36px), calc(var(--lamp-y) - 7px), 0);
      will-change: transform; touch-action: manipulation; display: none;
    }
    .lf-bushing {
      position: absolute; top: 4.5px; width: 5px; height: 5px; border-radius: 1.5px;
      background: linear-gradient(180deg, #ecd0a4 0%, #b98c52 46%, #684924 100%);
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.50), inset 0 1px 0 rgb(255 245 224 / 0.55);
    }
    .lf-bushing-left { left: 1px; }
    .lf-bushing-right { right: 1px; }
    .lf-acrylic-lip {
      position: absolute; left: 14px; right: 10px; top: 0px; height: 2.5px;
      border-radius: 3px 3px 1px 1px;
      background: linear-gradient(180deg, rgba(255,255,255,0.40) 0%, rgba(255,255,255,0.12) 100%);
      border-top: 0.75px solid rgba(255,255,255,0.52);
      box-shadow: 0 -1px 3px rgb(var(--light-rgb) / calc(0.26 * var(--lamp-power)));
      pointer-events: none;
    }
    .lf-carriage-body {
      position: absolute; left: 12px; right: 7px; top: 2px; height: 10px;
      border-radius: 4px 6px 6px 4px;
      background: var(--body-grad);
      border: 1px solid var(--ui-line);
      box-shadow: 0 3px 8px rgb(0 0 0 / 0.48), 0 1px 2px rgb(0 0 0 / 0.36), inset 0 1px 0 rgb(255 255 255 / 0.34), inset 0 -1px 0 rgb(0 0 0 / 0.70);
      overflow: hidden;
    }
    .lf-carriage-body::before {
      content: ""; position: absolute; left: 5px; right: 5px; top: 6.5px; height: 1px;
      background: linear-gradient(90deg, transparent, var(--ui-line), transparent);
    }
    .lf-carriage-body::after {
      content: ""; position: absolute; left: 6px; top: 3px; width: 2.5px; height: 2.5px; border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #ffffff, var(--rivet-color) 55%, #181818);
      box-shadow: 24px 0 0 -0.1px var(--rivet-color); opacity: 0.85;
    }
    /* Rueda dentada cinética compacta: rota suavemente con el avance de lectura */
    .lf-wheel {
      position: absolute; left: 4px; top: 0.5px; width: 13px; height: 13px; border-radius: 50%;
      background: repeating-conic-gradient(from 0deg, var(--wheel-tooth-a) 0 10deg, var(--wheel-tooth-b) 10deg 20deg);
      border: 1px solid var(--wheel-rim);
      box-shadow: 0 1.5px 4px rgb(0 0 0 / 0.52), inset 0 0 0 1px #1a1c20, 0 0 0 1px rgb(0 0 0 / 0.42);
      transform: rotate(var(--wheel-rot));
      will-change: transform;
    }
    .lf-wheel::before {
      content: ""; position: absolute; inset: 3.5px; border-radius: 50%;
      background: var(--wheel-hub); box-shadow: inset 0 0 0 1px rgb(15 15 18 / 0.6);
    }
    .lf-wheel::after {
      content: ""; position: absolute; left: 50%; top: 50%; width: 5px; height: 1px;
      background: rgb(20 20 24 / 0.72); transform: translate(-50%, -50%) rotate(-32deg); border-radius: 2px;
    }
    .lf-slit {
      position: absolute; left: 50%; top: 2.5px; width: var(--slit-w); height: 2.5px; transform: translateX(-50%); border-radius: 99px;
      transition: width 0.12s ease-out;
      background:
        radial-gradient(circle 2px at 20% 50%, #ffffff 0%, rgb(var(--light-rgb) / 0.88) 55%, transparent 100%),
        radial-gradient(circle 2.2px at 50% 50%, #ffffff 0%, rgb(var(--light-rgb) / 0.94) 55%, transparent 100%),
        radial-gradient(circle 2px at 80% 50%, #ffffff 0%, rgb(var(--light-rgb) / 0.88) 55%, transparent 100%),
        linear-gradient(180deg, rgb(var(--light-rgb) / 0.46) 0%, rgb(var(--light-rgb) / 0.86) 55%, rgb(var(--light-rgb) / 0.38) 100%);
      border: 0;
      box-shadow:
        inset 0 0.8px 1px rgba(0, 0, 0, 0.36),
        0 0.5px 0 rgba(255, 255, 255, 0.28),
        0 -1px calc(6px * var(--slit-glow)) rgb(var(--light-rgb) / calc(0.70 * var(--slit-glow) * var(--lamp-power)));
      opacity: calc(0.22 + 0.78 * var(--slit-glow) * var(--lamp-power));
    }
    .lf-lever {
      position: absolute; right: 5px; top: 6px; width: 6px; height: 2.5px; border-radius: 1.5px;
      background: var(--lever-grad); box-shadow: 0 1px 2px rgb(0 0 0 / 0.50), inset 0 1px 0 rgb(255 255 255 / 0.35);
      transform: rotate(-22deg); transform-origin: left center;
    }
    .lf-knob {
      position: absolute; right: 12px; top: 4.5px; width: 4.5px; height: 4.5px; border-radius: 50%;
      background: var(--knob-grad); box-shadow: 0 1px 2px rgb(0 0 0 / 0.55);
    }
    .lf-carriage[aria-pressed="false"] .lf-knob { filter: brightness(0.7); }

    .lf-root[data-rail="classic_carriage"] .lf-rail,
    .lf-root[data-rail="classic_carriage"] .lf-carriage { display: block; }
    .lf-root[data-rail="classic_carriage"][data-mode="sweep"] .lf-needle,
    .lf-root[data-rail="classic_carriage"][data-mode="pointer"] .lf-needle { display: block; }

    /* ---------- Barra Superior ---------- */

    .lf-topbar {
      position: absolute; top: 0; left: 0; right: 0; z-index: 60;
      height: 50px; padding: 0 14px;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      background: rgb(14 16 21 / 0.90); border-bottom: 1px solid var(--ui-line);
      box-shadow: 0 6px 20px rgb(0 0 0 / 0.28); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      transform: translate3d(0, 0, 0); opacity: 1;
      transition: transform 0.28s cubic-bezier(0.22, 0.8, 0.24, 1), opacity 0.22s ease;
      font-family: ${UI_SANS}; pointer-events: auto; user-select: none;
    }
    .lf-topbar.is-hidden { transform: translate3d(0, -112%, 0); opacity: 0; pointer-events: none; }
    .lf-root[data-light-stage="true"] .lf-topbar {
      background: color-mix(in srgb, var(--paper) 90%, transparent);
      color: var(--ink); border-bottom: 1px solid var(--rule); box-shadow: 0 2px 12px rgb(15 23 42 / 0.06);
    }
    .lf-root[data-light-stage="true"] .lf-icon-btn { color: var(--ink); border-color: transparent; background: rgb(15 23 42 / 0.04); }
    .lf-root[data-light-stage="true"] .lf-icon-btn:hover { background: rgb(15 23 42 / 0.10); color: var(--ink); border-color: var(--rule); }
    .lf-root[data-light-stage="true"] .lf-icon-btn.is-active { background: rgb(15 23 42 / 0.14); color: var(--ink); border-color: rgb(15 23 42 / 0.25); }
    .lf-root[data-light-stage="true"] .lf-light-picker { color: var(--ink); background: rgb(15 23 42 / 0.04); border-color: var(--rule); }
    .lf-root[data-light-stage="true"] .lf-light-picker select { color: var(--ink); }
    .lf-root[data-light-stage="true"] .lf-progress-num { color: var(--ink-soft); }
    .lf-root[data-light-stage="true"] .lf-progress-track { background: rgb(15 23 42 / 0.12); }
    .lf-root[data-light-stage="true"] .lf-progress-fill { background: var(--ink); }

    .lf-topbar-left, .lf-topbar-right { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .lf-topbar-left { flex: 1 1 auto; } .lf-topbar-right { flex: none; }

    .lf-icon-btn {
      position: relative; flex: none; width: 34px; height: 34px; padding: 0;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid transparent; border-radius: 9px; background: transparent; color: var(--ui-text); cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .lf-icon-btn:hover { background: rgb(255 255 255 / 0.09); color: var(--accent-bright); border-color: var(--ui-line); }
    .lf-icon-btn.is-active { color: var(--accent-bright); background: rgb(255 255 255 / 0.13); border-color: var(--ui-line); }
    .lf-icon-btn[aria-pressed="false"] { color: var(--ui-muted); }

    .lf-settings-pill-btn {
      display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 11px;
      border: 1px solid var(--ui-line); border-radius: 9px;
      background: rgb(255 255 255 / 0.07); color: var(--accent-bright);
      font-size: 12px; font-weight: 600; cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .lf-settings-pill-btn:hover, .lf-settings-pill-btn.is-active { background: rgb(255 255 255 / 0.15); border-color: var(--accent); }
    .lf-root[data-light-stage="true"] .lf-settings-pill-btn { background: rgb(15 23 42 / 0.07); color: var(--ink); border-color: var(--rule); }
    .lf-root[data-light-stage="true"] .lf-settings-pill-btn.is-active { background: rgb(15 23 42 / 0.15); }

    .lf-badge {
      position: absolute; top: 2px; right: 2px; min-width: 15px; height: 15px; padding: 0 3px;
      border-radius: 99px; background: var(--accent); color: #111316;
      font-family: ${UI_MONO}; font-size: 9.5px; font-weight: 700; line-height: 15px; text-align: center; display: none;
    }
    .lf-badge.has-items { display: block; }

    .lf-progress { display: flex; align-items: center; gap: 8px; min-width: 0; margin-left: 4px; }
    .lf-progress-num { font-family: ${UI_MONO}; font-size: 11px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--ui-text); }
    .lf-progress-track { display: block; width: clamp(44px, 8vw, 116px); height: 3.5px; border-radius: 99px; background: rgb(255 255 255 / 0.14); overflow: hidden; flex: none; }
    .lf-progress-fill { display: block; width: 100%; height: 100%; background: var(--accent); transform-origin: 0 50%; transform: scaleX(0); transition: transform 0.18s linear; }

    .lf-light-picker {
      display: inline-flex; align-items: center; gap: 5px; height: 34px; padding: 0 8px 0 9px;
      border: 1px solid transparent; border-radius: 9px; color: var(--ui-text); cursor: pointer;
    }
    .lf-light-picker:hover { background: rgb(255 255 255 / 0.08); border-color: var(--ui-line); }
    .lf-light-picker svg { width: 15px; height: 15px; color: var(--accent); flex: none; }
    .lf-light-picker select {
      appearance: none; -webkit-appearance: none; background: transparent; border: 0; outline: 0; cursor: pointer;
      color: var(--ui-text); font-size: 12px; font-weight: 500; padding: 0 15px 0 0; max-width: 132px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7' viewBox='0 0 10 7'%3E%3Cpath d='M1 1.5l4 4 4-4' fill='none' stroke='%23aeb8c4' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: right 1px center;
    }
    .lf-light-picker select option { background: #14171c; color: #eef2f6; }

    /* ---------- Píldora flotante contextual al seleccionar texto ---------- */

    .lf-sel-pill {
      position: fixed; z-index: 75; display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 12px; border-radius: 999px;
      background: rgb(16 19 26 / 0.96); border: 1px solid var(--accent);
      color: var(--accent-bright); font-family: ${UI_SANS}; font-size: 12px; font-weight: 600;
      box-shadow: 0 10px 26px rgb(0 0 0 / 0.45); cursor: pointer;
      opacity: 0; visibility: hidden; pointer-events: none;
      transform: translate(-50%, -100%) translateY(-6px);
      transition: opacity 0.14s ease, transform 0.14s ease, visibility 0s linear 0.14s;
    }
    .lf-sel-pill.is-visible {
      opacity: 1; visibility: visible; pointer-events: auto;
      transform: translate(-50%, -100%) translateY(-10px);
      transition: opacity 0.14s ease, transform 0.14s ease, visibility 0s;
    }
    .lf-sel-pill:hover { background: rgb(28 33 44 / 0.98); }
    .lf-sel-pill svg { width: 14px; height: 14px; }

    /* ---------- Buscador Interno, TOC y Panel de Notas ---------- */

    .lf-searchbar {
      position: absolute; top: 58px; left: 50%; transform: translateX(-50%) translateY(-8px); z-index: 68;
      display: flex; align-items: center; gap: 6px; padding: 6px 11px;
      width: min(390px, calc(100vw - 24px));
      background: var(--ui-surface); border: 1px solid var(--ui-line); border-radius: 12px;
      box-shadow: 0 16px 40px rgb(0 0 0 / 0.55); opacity: 0; visibility: hidden; pointer-events: none;
      transition: opacity 0.16s ease, transform 0.18s ease, visibility 0s linear 0.18s;
    }
    .lf-searchbar.is-open { opacity: 1; visibility: visible; pointer-events: auto; transform: translateX(-50%) translateY(0); transition: opacity 0.16s ease, transform 0.18s ease, visibility 0s; }
    .lf-searchbar input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: var(--ui-text); font-size: 13px; padding: 4px 2px; }
    .lf-search-count { font-family: ${UI_MONO}; font-size: 11px; color: var(--ui-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .lf-searchbar button { width: 28px; height: 28px; border: 0; border-radius: 7px; background: transparent; color: var(--ui-text); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .lf-searchbar button:hover { background: rgb(255 255 255 / 0.1); }

    .lf-toc, .lf-notes-drawer {
      position: absolute; top: 58px; bottom: 16px; z-index: 68;
      width: min(310px, calc(100vw - 24px)); display: flex; flex-direction: column;
      background: var(--ui-surface); border: 1px solid var(--ui-line); border-radius: 14px;
      box-shadow: 0 22px 54px rgb(0 0 0 / 0.58); opacity: 0; visibility: hidden; pointer-events: none;
      transition: opacity 0.18s ease, transform 0.2s ease, visibility 0s linear 0.2s; overflow: hidden;
      backdrop-filter: blur(16px);
    }
    .lf-toc { left: 12px; transform: translateX(-12px); }
    .lf-notes-drawer { right: 12px; transform: translateX(12px); }
    .lf-toc.is-open, .lf-notes-drawer.is-open { opacity: 1; visibility: visible; pointer-events: auto; transform: translateX(0); transition: opacity 0.18s ease, transform 0.2s ease, visibility 0s; }

    .lf-drawer-head {
      display: flex; align-items: center; justify-content: space-between; padding: 12px 14px;
      border-bottom: 1px solid var(--ui-line); font-size: 12.5px; font-weight: 700; color: var(--accent-bright);
    }
    .lf-toc-list, .lf-notes-list { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; }
    .lf-toc-item { text-align: left; border: 0; background: transparent; color: var(--ui-text); cursor: pointer; padding: 7px 9px; border-radius: 8px; font-size: 12.5px; line-height: 1.35; }
    .lf-toc-item:hover { background: var(--ui-card-hover); color: var(--accent-bright); }
    .lf-toc-item[data-lvl="3"] { padding-left: 20px; font-size: 12px; color: var(--ui-muted); }
    .lf-toc-item[data-lvl="4"] { padding-left: 30px; font-size: 11.5px; color: var(--ui-muted); }
    .lf-toc-empty { padding: 18px 10px; font-size: 12px; color: var(--ui-muted); line-height: 1.5; }

    .lf-note-card {
      padding: 9px 10px; border-radius: 10px; background: var(--ui-card); border: 1px solid var(--ui-line);
      display: flex; flex-direction: column; gap: 7px;
    }
    .lf-note-quote {
      font-size: 12.5px; line-height: 1.45; color: var(--ui-text);
      border-left: 2.5px solid var(--accent); padding-left: 8px;
      display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
    }
    .lf-note-actions { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .lf-notes-foot { display: flex; gap: 8px; padding: 10px 12px; border-top: 1px solid var(--ui-line); }

    /* ---------- DASHBOARD MODULAR CON PESTAÑAS ---------- */

    .lf-settings {
      position: absolute; top: 58px; right: 12px; z-index: 70;
      width: min(444px, calc(100vw - 24px)); max-height: calc(100vh - 74px);
      display: flex; flex-direction: column;
      background: var(--ui-surface); border: 1px solid var(--ui-line); border-radius: 16px;
      box-shadow: 0 28px 70px rgb(0 0 0 / 0.68); color: var(--ui-text);
      backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      transform-origin: top right; opacity: 0; visibility: hidden; pointer-events: none;
      transform: translate3d(0, -8px, 0) scale(0.98);
      transition: opacity 0.18s ease, transform 0.2s ease, visibility 0s linear 0.2s;
      font-family: ${UI_SANS}; overflow: hidden;
    }
    .lf-settings.is-open { opacity: 1; visibility: visible; pointer-events: auto; transform: translate3d(0, 0, 0) scale(1); transition: opacity 0.18s ease, transform 0.2s ease, visibility 0s; }

    .lf-settings-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 13px 15px 10px;
    }
    .lf-settings-brand { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .lf-settings-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--accent-bright); letter-spacing: -0.01em; }
    .lf-ver-pill {
      font-family: ${UI_MONO}; font-size: 10px; padding: 2px 6px; border-radius: 99px;
      background: var(--ui-card); border: 1px solid var(--ui-line); color: var(--ui-muted);
    }
    .lf-settings-close {
      width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
      border: 0; border-radius: 8px; background: transparent; color: var(--ui-muted); cursor: pointer;
    }
    .lf-settings-close:hover { color: var(--accent-bright); background: rgb(255 255 255 / 0.1); }

    /* Barra de pestañas */
    .lf-tabs {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px;
      padding: 0 12px 10px; border-bottom: 1px solid var(--ui-line);
    }
    .lf-tab-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      height: 32px; padding: 0 8px; border: 1px solid transparent; border-radius: 9px;
      background: transparent; color: var(--ui-muted); font-size: 12px; font-weight: 600; cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .lf-tab-btn svg { width: 14px; height: 14px; }
    .lf-tab-btn:hover { background: var(--ui-card); color: var(--ui-text); }
    .lf-tab-btn.is-active {
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border-color: color-mix(in srgb, var(--accent) 42%, transparent);
      color: var(--accent-bright);
    }

    .lf-settings-scroll {
      overflow-y: auto; overscroll-behavior: contain; padding: 14px 15px 16px;
      scrollbar-width: thin; scrollbar-color: var(--ui-line) transparent;
    }
    .lf-tab-panel { display: none; flex-direction: column; gap: 14px; }
    .lf-tab-panel.is-active { display: flex; }

    /* Tarjetas agrupadoras */
    .lf-card {
      padding: 12px; border-radius: 12px;
      background: var(--ui-card); border: 1px solid var(--ui-line);
      display: flex; flex-direction: column; gap: 10px;
    }
    .lf-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .lf-card-title { font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--ui-muted); }
    .lf-hint-text { font-size: 11.5px; line-height: 1.45; color: var(--ui-muted); margin: 0; }

    /* Hero de controles rápidos (Pestaña Inicio) */
    .lf-quick-row { display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center; }
    .lf-lamp-hero {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 9px 12px; border-radius: 10px; cursor: pointer;
      border: 1px solid var(--ui-line); background: rgb(255 255 255 / 0.05);
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .lf-lamp-hero[aria-pressed="true"] {
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border-color: color-mix(in srgb, var(--accent) 45%, transparent);
    }
    .lf-lamp-hero-label { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; color: var(--accent-bright); }
    .lf-lamp-hero-state { font-family: ${UI_MONO}; font-size: 10.5px; font-weight: 700; color: var(--accent); text-transform: uppercase; }

    .lf-stepper { display: inline-flex; align-items: center; border: 1px solid var(--ui-line); border-radius: 10px; overflow: hidden; background: rgb(255 255 255 / 0.04); }
    .lf-stepper button { width: 34px; height: 38px; border: 0; background: transparent; color: var(--ui-text); font-weight: 700; cursor: pointer; }
    .lf-stepper button:hover { background: var(--ui-card-hover); color: var(--accent-bright); }
    .lf-stepper span { font-family: ${UI_MONO}; font-size: 11px; padding: 0 6px; color: var(--accent); min-width: 44px; text-align: center; }

    /* Tarjetas visuales de Presets */
    .lf-preset-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .lf-preset-card {
      display: flex; align-items: center; gap: 10px; text-align: left;
      padding: 8px 10px; border-radius: 11px;
      border: 1px solid var(--ui-line); background: rgb(255 255 255 / 0.035);
      cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
    }
    .lf-preset-card:hover { background: var(--ui-card-hover); border-color: var(--accent); transform: translateY(-1px); }
    .lf-preset-card.is-active {
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border-color: var(--accent);
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 35%, transparent);
    }
    .lf-preset-swatch {
      position: relative; width: 32px; height: 32px; border-radius: 8px; flex: none; overflow: hidden;
      border: 1px solid rgb(255 255 255 / 0.18);
      display: flex; flex-direction: column; justify-content: center; gap: 3px; padding: 6px;
    }
    .lf-preset-swatch i { display: block; height: 2px; border-radius: 2px; opacity: 0.72; }
    .lf-preset-swatch i:last-child { width: 65%; }
    .lf-preset-meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .lf-preset-name { font-size: 12px; font-weight: 600; color: var(--ui-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lf-preset-sub { font-size: 10.5px; color: var(--ui-muted); line-height: 1.25; }

    /* Botón Circadiano y WCAG */
    .lf-action-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      width: 100%; height: 34px; padding: 0 12px; border-radius: 9px;
      border: 1px solid color-mix(in srgb, var(--accent) 36%, transparent);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      color: var(--accent-bright); font-size: 12px; font-weight: 600; cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .lf-action-btn:hover { background: color-mix(in srgb, var(--accent) 22%, transparent); border-color: var(--accent); }
    .lf-action-btn svg { width: 15px; height: 15px; }

    /* Mini-visor óptico en vivo (Pestaña Luz) */
    .lf-optics-preview {
      position: relative; height: 92px; border-radius: 10px; overflow: hidden;
      background: #0d1016; border: 1px solid var(--ui-line);
      display: flex; flex-direction: column; justify-content: center; align-items: center;
    }
    .lf-optics-beam {
      position: absolute; inset: 0; pointer-events: none;
      transition: background 0.16s ease, opacity 0.16s ease;
    }
    .lf-optics-lines {
      position: relative; z-index: 2; width: 72%; display: flex; flex-direction: column; gap: 7px;
      margin-bottom: 10px; pointer-events: none;
    }
    .lf-optics-lines span { display: block; height: 3px; border-radius: 3px; background: rgba(255,255,255,0.22); }
    .lf-optics-lines span.is-active { background: rgba(255,255,255,0.86); height: 3.5px; }
    .lf-optics-carriage {
      position: relative; z-index: 3; width: 42px; height: 7px; border-radius: 99px;
      background: linear-gradient(180deg, #98a2ad, #2d3339);
      box-shadow: 0 -2px 10px rgb(var(--light-rgb) / 0.7);
    }
    .lf-optics-badge {
      position: absolute; top: 7px; right: 8px; z-index: 4;
      font-family: ${UI_MONO}; font-size: 10px; padding: 2px 7px; border-radius: 99px;
      background: rgba(12, 15, 20, 0.82); border: 1px solid var(--ui-line); color: var(--accent-bright);
    }
    .lf-optics-dir {
      position: absolute; top: 7px; left: 8px; z-index: 4;
      font-family: ${UI_MONO}; font-size: 10px; padding: 2px 7px; border-radius: 99px;
      background: rgba(12, 15, 20, 0.82); border: 1px solid var(--ui-line); color: var(--ui-muted);
    }

    /* Swatches visuales de temperatura, papel y material */
    .lf-swatch-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .lf-temp-btn, .lf-paper-btn, .lf-seg-btn {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
      padding: 7px 6px; border-radius: 9px;
      border: 1px solid var(--ui-line); background: rgb(255 255 255 / 0.03);
      color: var(--ui-text); font-size: 11px; font-weight: 500; cursor: pointer;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .lf-temp-btn:hover, .lf-paper-btn:hover, .lf-seg-btn:hover { background: var(--ui-card-hover); }
    .lf-temp-btn.is-active, .lf-paper-btn.is-active, .lf-seg-btn.is-active {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--accent-bright);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 40%, transparent);
    }
    .lf-dot { width: 18px; height: 18px; border-radius: 50%; border: 1px solid rgb(255 255 255 / 0.25); }
    .lf-paper-chip { width: 26px; height: 18px; border-radius: 5px; border: 1px solid rgb(255 255 255 / 0.22); display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; }
    .lf-temp-k { font-family: ${UI_MONO}; font-size: 9.5px; color: var(--ui-muted); }

    .lf-seg-group { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .lf-seg-group.cols-2 { grid-template-columns: repeat(2, 1fr); }
    .lf-seg-group.cols-4 { grid-template-columns: repeat(4, 1fr); }
    .lf-seg-btn { flex-direction: row; padding: 7px 8px; font-size: 11.5px; }

    /* Campos y sliders */
    .lf-settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px 13px; }
    .lf-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .lf-field-wide { grid-column: 1 / -1; }
    .lf-field-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .lf-field-label { font-size: 12px; font-weight: 500; color: var(--ui-text); }
    .lf-field output { font-family: ${UI_MONO}; font-size: 11px; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; white-space: nowrap; flex: none; }
    .lf-field output.is-warn { color: #fbbf24; }
    .lf-field output.is-good { color: #86efac; }

    .lf-field select {
      width: 100%; height: 34px; padding: 0 26px 0 10px; appearance: none; -webkit-appearance: none;
      border: 1px solid var(--ui-line); border-radius: 9px; background-color: rgb(255 255 255 / 0.05);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7' viewBox='0 0 10 7'%3E%3Cpath d='M1 1.5l4 4 4-4' fill='none' stroke='%23aeb8c4' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: right 9px center;
      color: var(--ui-text); font-size: 12.5px; cursor: pointer; outline: none;
    }
    .lf-field select option { background: #14171c; color: #eef2f6; }

    .lf-settings input[type="range"] {
      -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 5px; margin: 7px 0;
      border-radius: 99px; cursor: pointer; outline: none;
      background: linear-gradient(to right, var(--accent) 0%, var(--accent) var(--fill, 50%), rgba(255, 255, 255, 0.22) var(--fill, 50%), rgba(255, 255, 255, 0.22) 100%);
    }
    .lf-settings input[type="range"]::-webkit-slider-runnable-track { height: 5px; border-radius: 99px; background: transparent; }
    .lf-settings input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none; appearance: none; width: 15px; height: 15px; margin-top: -5px;
      border: 1.5px solid rgba(15, 18, 24, 0.72); border-radius: 50%;
      background: var(--accent-bright); box-shadow: 0 1px 4px rgb(0 0 0 / 0.65);
      transition: transform 0.12s ease;
    }
    .lf-settings input[type="range"]::-webkit-slider-thumb:hover { transform: scale(1.14); }
    .lf-settings input[type="range"]::-moz-range-track { height: 5px; border-radius: 99px; background: transparent; border: 0; }
    .lf-settings input[type="range"]::-moz-range-thumb {
      width: 15px; height: 15px; border: 1.5px solid rgba(15, 18, 24, 0.72); border-radius: 50%;
      background: var(--accent-bright); box-shadow: 0 1px 4px rgb(0 0 0 / 0.65);
    }

    /* Toggles descriptivos */
    .lf-toggle-list { display: flex; flex-direction: column; gap: 9px; }
    .lf-toggle-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; cursor: pointer; user-select: none; }
    .lf-toggle-row input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .lf-toggle-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .lf-toggle-title { font-size: 12.5px; font-weight: 500; color: var(--ui-text); }
    .lf-toggle-desc { font-size: 11px; line-height: 1.35; color: var(--ui-muted); }
    .lf-switch { position: relative; flex: none; width: 32px; height: 18px; margin-top: 2px; border-radius: 99px; background: rgb(255 255 255 / 0.16); transition: background 0.16s ease; }
    .lf-switch::after { content: ""; position: absolute; left: 2px; top: 2px; width: 14px; height: 14px; border-radius: 50%; background: #9aa4b0; transition: transform 0.16s ease, background 0.16s ease; }
    .lf-toggle-row input:checked + .lf-switch { background: color-mix(in srgb, var(--accent) 48%, transparent); }
    .lf-toggle-row input:checked + .lf-switch::after { transform: translateX(14px); background: var(--accent-bright); }

    /* Sitios restringidos */
    .lf-block-row { display: flex; gap: 6px; }
    .lf-block-row input {
      flex: 1; min-width: 0; height: 32px; padding: 0 10px;
      border: 1px solid var(--ui-line); border-radius: 8px;
      background: rgb(255 255 255 / 0.05); color: var(--ui-text); font-size: 12px; outline: none;
    }
    .lf-block-row input:focus { border-color: var(--accent); }
    .lf-mini-btn {
      height: 32px; padding: 0 11px; border: 1px solid var(--ui-line); border-radius: 8px;
      background: rgb(255 255 255 / 0.06); color: var(--ui-text); font-size: 11.5px; font-weight: 500; cursor: pointer; white-space: nowrap;
    }
    .lf-mini-btn:hover { background: rgb(255 255 255 / 0.14); color: var(--accent-bright); }
    .lf-mini-btn.is-danger { border-color: rgba(248, 113, 113, 0.35); color: #fca5a5; }
    .lf-mini-btn.is-danger:hover { background: rgba(248, 113, 113, 0.16); }
    .lf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .lf-chip {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px;
      border-radius: 99px; background: rgb(255 255 255 / 0.07); border: 1px solid var(--ui-line);
      font-family: ${UI_MONO}; font-size: 11px; color: var(--ui-text);
    }
    .lf-chip button { all: unset; cursor: pointer; color: var(--ui-muted); font-weight: 700; padding: 0 2px; }
    .lf-chip button:hover { color: #fca5a5; }
    .lf-chips-empty { font-size: 11.5px; color: var(--ui-muted); }

    .lf-settings-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-top: 1px solid var(--ui-line); }
    .lf-settings-hint { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 11px; line-height: 1.45; color: var(--ui-muted); }
    .lf-kbd-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    .lf-settings-hint kbd { display: inline-block; padding: 1px 5px; border: 1px solid var(--ui-line); border-radius: 4px; font-family: ${UI_MONO}; font-size: 10px; color: var(--ui-text); }
    .lf-reset-btn { flex: none; height: 30px; padding: 0 11px; border: 1px solid var(--ui-line); border-radius: 8px; background: transparent; color: var(--ui-text); font-size: 11.5px; font-weight: 600; cursor: pointer; }
    .lf-reset-btn:hover { background: rgb(255 255 255 / 0.1); color: var(--accent-bright); }

    .lf-adv-details {
      border-radius: 12px; background: var(--ui-card); border: 1px solid var(--ui-line);
      overflow: hidden;
    }
    .lf-adv-details > summary {
      list-style: none; cursor: pointer; user-select: none;
      display: flex; align-items: center; justify-content: space-between;
      padding: 11px 12px; font-size: 12px; font-weight: 700; color: var(--ui-muted);
      letter-spacing: 0.03em; text-transform: uppercase;
    }
    .lf-adv-details > summary::-webkit-details-marker { display: none; }
    .lf-adv-details > summary::after { content: '▸'; font-size: 12px; transition: transform 0.16s ease; }
    .lf-adv-details[open] > summary { color: var(--accent-bright); border-bottom: 1px solid var(--ui-line); }
    .lf-adv-details[open] > summary::after { transform: rotate(90deg); }
    .lf-adv-body { padding: 12px; display: flex; flex-direction: column; gap: 12px; }

    .lf-toast {
      position: absolute; left: 50%; top: 60px; z-index: 80;
      display: inline-flex; align-items: center; gap: 10px;
      padding: 7px 14px; border-radius: 99px;
      background: rgb(14 17 22 / 0.94); border: 1px solid var(--ui-line);
      color: var(--accent-bright); font-family: ${UI_SANS}; font-size: 12px; font-weight: 600; white-space: nowrap;
      box-shadow: 0 10px 28px rgb(0 0 0 / 0.45);
      transform: translate3d(-50%, -8px, 0); opacity: 0; pointer-events: none;
      transition: opacity 0.18s ease, transform 0.2s ease;
    }
    .lf-toast.is-visible { opacity: 1; transform: translate3d(-50%, 0, 0); }
    .lf-toast.has-action.is-visible { pointer-events: auto; }
    .lf-toast-undo {
      border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
      background: color-mix(in srgb, var(--accent) 18%, transparent);
      color: var(--accent-bright); border-radius: 99px;
      padding: 2px 9px; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .lf-toast-undo:hover { background: color-mix(in srgb, var(--accent) 32%, transparent); }

    .lf-root[data-reduced-motion="true"] *,
    .lf-root[data-reduced-motion="true"] *::before,
    .lf-root[data-reduced-motion="true"] *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }

    @media (max-width: 640px) {
      .lf-topbar { padding: 0 8px; gap: 4px; }
      .lf-progress-track { width: 38px; }
      .lf-light-picker select { max-width: 78px; font-size: 11px; }
      .lf-icon-btn { width: 31px; height: 31px; }
      .lf-settings-pill-btn span { display: none; }
    }
    @media (max-width: 440px) {
      .lf-settings { right: 8px; width: calc(100vw - 16px); }
      .lf-settings-grid, .lf-preset-grid { grid-template-columns: 1fr; }
      .lf-progress-track, .lf-light-picker svg { display: none; }
    }
  `;
}


  // === src/core/markup.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 7: ICONOS Y MARKUP DEL LECTOR + DASHBOARD CON PESTAÑAS
 * ------------------------------------------------------------------ */


const ICONS = Object.freeze({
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

function buildReaderMarkup(hostLabel) {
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

  const safeHost = String(hostLabel || 'este sitio').replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });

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
                <span>Lightbeam Reader</span>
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
            <h2 class="lf-settings-title">Lightbeam Reader</h2>
            <span class="lf-ver-pill">v${VERSION}</span>
          </div>
          <button type="button" class="lf-settings-close" id="lf-settings-close" aria-label="Cerrar panel">${ICONS.close}</button>
        </div>

        <nav class="lf-tabs" role="tablist" aria-label="Secciones del panel">
          <button type="button" class="lf-tab-btn is-active" role="tab" aria-selected="true" data-tab="quick">${ICONS.spark}<span>Lectura</span></button>
          <button type="button" class="lf-tab-btn" role="tab" aria-selected="false" data-tab="settings">${ICONS.sliders}<span>Ajustes</span></button>
        </nav>

        <div class="lf-settings-scroll">
          <!-- PESTAÑA 1: LECTURA (LO ESENCIAL EN 3 DECISIONES) -->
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
                <span class="lf-card-title">Ambiente (solo luz y papel)</span>
              </div>
              <div class="lf-preset-grid">${presetCards}</div>
              <button type="button" class="lf-action-btn" id="lf-circadian-now">
                ${ICONS.clock}
                <span>Automático según la hora local</span>
              </button>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Guía de lectura</span>
              </div>
              <div class="lf-seg-group">
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="classic_carriage">Carro cinético</button>
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="top_bar">Haz cenital</button>
                <button type="button" class="lf-seg-btn" data-choice-key="railStyle" data-choice-val="hidden">Solo luz</button>
              </div>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Modo de enfoque</span>
              </div>
              <div class="lf-seg-group">
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="band">Banda</button>
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="sweep">Barrido</button>
                <button type="button" class="lf-seg-btn" data-choice-key="sweepMode" data-choice-val="pointer">Puntero</button>
              </div>
              <p class="lf-hint-text" id="lf-mode-desc"></p>
            </div>
          </section>

          <!-- PESTAÑA 2: AJUSTES + AVANZADO PLEGABLE -->
          <section class="lf-tab-panel" data-panel="settings" role="tabpanel">
            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Ritmo y voz</span>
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
              <div class="lf-seg-group">
                <button type="button" class="lf-seg-btn" data-choice-key="pauseStyle" data-choice-val="fast">Ágil</button>
                <button type="button" class="lf-seg-btn" data-choice-key="pauseStyle" data-choice-val="natural">Natural</button>
                <button type="button" class="lf-seg-btn" data-choice-key="pauseStyle" data-choice-val="calm">Calma</button>
              </div>
              <div class="lf-toggle-list">
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Pausas humanas</span>
                    <span class="lf-toggle-desc">Respiros adaptativos en comas, puntos y saltos de párrafo.</span>
                  </span>
                  <input type="checkbox" data-set="humanPauses"><span class="lf-switch"></span>
                </label>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Ancla visual inicial</span>
                    <span class="lf-toggle-desc">Resalta el inicio de cada palabra para fijar la mirada.</span>
                  </span>
                  <input type="checkbox" data-set="bionicMode"><span class="lf-switch"></span>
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
              </div>
            </div>

            <div class="lf-card">
              <div class="lf-card-head">
                <span class="lf-card-title">Tipografía y comodidad</span>
              </div>
              <div class="lf-seg-group">
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="sans">Sans</button>
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="serif">Serif</button>
                <button type="button" class="lf-seg-btn" data-choice-key="fontFamily" data-choice-val="mono">Mono</button>
              </div>
              <button type="button" class="lf-action-btn" id="lf-wcag-apply">
                ${ICONS.spark}
                <span>Aplicar espaciado amplio</span>
              </button>
            </div>

            <details class="lf-adv-details">
              <summary>Avanzado (óptica, papel y sitios)</summary>
              <div class="lf-adv-body">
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

                <div class="lf-swatch-row">${tempSwatches}</div>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Acoplamiento Dim-to-Warm</span>
                    <span class="lf-toggle-desc">Calienta el espectro al bajar intensidad.</span>
                  </span>
                  <input type="checkbox" data-set="dimToWarm"><span class="lf-switch"></span>
                </label>

                <div class="lf-settings-grid">
                  <label class="lf-field lf-field-wide">
                    <span class="lf-field-head"><span class="lf-field-label">Intensidad de lámpara</span><output data-out="lampIntensity"></output></span>
                    <input type="range" data-set="lampIntensity" min="15" max="140" step="5">
                  </label>
                  <label class="lf-field lf-field-wide">
                    <span class="lf-field-head"><span class="lf-field-label">Contraste de entorno</span><output data-out="surroundContrast"></output></span>
                    <input type="range" data-set="surroundContrast" min="20" max="100" step="5">
                  </label>
                  <label class="lf-field">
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
                  <label class="lf-field">
                    <span class="lf-field-head"><span class="lf-field-label">Altura de riel</span><output data-out="railY"></output></span>
                    <input type="range" data-set="railY" min="46" max="68" step="0.5">
                  </label>
                  <label class="lf-field">
                    <span class="lf-field-head"><span class="lf-field-label">Relieve de textura</span><output data-out="textureStrength"></output></span>
                    <input type="range" data-set="textureStrength" min="0" max="100" step="5">
                  </label>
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

                <div class="lf-swatch-row">${paperSwatches}</div>
                <div class="lf-seg-group cols-4">
                  <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="cotton">Algodón</button>
                  <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="laid">Verjurado</button>
                  <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="linen">Lino</button>
                  <button type="button" class="lf-seg-btn" data-choice-key="paperTexture" data-choice-val="none">Liso</button>
                </div>
                <div class="lf-seg-group">${hardwareSwatches}</div>
                <div class="lf-seg-group cols-2">
                  <button type="button" class="lf-seg-btn" data-choice-key="pageLayout" data-choice-val="sheet">Hoja con márgenes</button>
                  <button type="button" class="lf-seg-btn" data-choice-key="pageLayout" data-choice-val="infinite">Pantalla completa</button>
                </div>
                <label class="lf-toggle-row">
                  <span class="lf-toggle-info">
                    <span class="lf-toggle-title">Clic mecánico</span>
                    <span class="lf-toggle-desc">Pulso acústico tenue al cambiar de línea.</span>
                  </span>
                  <input type="checkbox" data-set="clickSound"><span class="lf-switch"></span>
                </label>

                <button type="button" class="lf-mini-btn is-danger" id="lf-block-current" style="width:100%;">Desactivar en ${safeHost}</button>
                <div class="lf-block-row">
                  <input type="text" id="lf-block-input" placeholder="Ej. youtube.com, docs.google.com" autocomplete="off" spellcheck="false">
                  <button type="button" class="lf-mini-btn" id="lf-block-add">Añadir</button>
                </div>
                <div class="lf-chips" id="lf-block-list"></div>
              </div>
            </details>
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

      <div class="lf-toast" id="lf-toast" role="status" aria-live="polite"><span id="lf-toast-msg"></span><button type="button" class="lf-toast-undo" id="lf-toast-undo" hidden>Deshacer</button></div>
    </div>
  `;
}


  // === src/core/reader.js ===
/* ------------------------------------------------------------------ *
 *  MÓDULO 8: CONTROLADOR PRINCIPAL DEL LECTOR Y DASHBOARD
 * ------------------------------------------------------------------ */








function initLamparaLectora(adapter) {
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


  // === src/adapters/extension.js ===
/* ------------------------------------------------------------------ *
 *  ADAPTADOR EXTENSIÓN MANIFEST V3 (Chrome / Edge / Brave / Firefox)
 * ------------------------------------------------------------------ */



(function bootExtensionContent() {
  if (window.__LAMPARA_LECTORA_CTRL__ || window.__LAMPARA_LECTORA_BOOTING__) return;
  window.__LAMPARA_LECTORA_BOOTING__ = true;

  const memCache = Object.create(null);
  const api = typeof browser !== 'undefined' && browser.storage
    ? browser
    : (typeof chrome !== 'undefined' && chrome.storage ? chrome : null);

  function isSyncKey(key) {
    return key === STORAGE_KEY || key === LEGACY_STORAGE_KEY;
  }

  function storageGet(area, keys) {
    return new Promise(function (resolve) {
      if (!area || typeof area.get !== 'function') { resolve({}); return; }
      try {
        let settled = false;
        const finish = function (res) {
          if (settled) return;
          settled = true;
          resolve(res && typeof res === 'object' ? res : {});
        };
        const ret = area.get(keys, function (res) { finish(res); });
        if (ret && typeof ret.then === 'function') {
          ret.then(finish, function () { finish({}); });
        }
      } catch (_) {
        resolve({});
      }
    });
  }

  function storageSet(area, payload) {
    return new Promise(function (resolve) {
      if (!area || typeof area.set !== 'function') { resolve(false); return; }
      try {
        let settled = false;
        const finish = function (ok) {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        const ret = area.set(payload, function () {
          const err = api && api.runtime && api.runtime.lastError;
          finish(!err);
        });
        if (ret && typeof ret.then === 'function') {
          ret.then(function () { finish(true); }, function () { finish(false); });
        }
      } catch (_) {
        resolve(false);
      }
    });
  }

  const extStorage = {
    getValue: function (key, fallback) {
      if (Object.prototype.hasOwnProperty.call(memCache, key) && memCache[key] !== undefined) {
        return memCache[key];
      }
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) { return fallback; }
    },
    setValue: function (key, value) {
      memCache[key] = value;
      const writeLocal = function () {
        try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* nada */ }
      };
      if (api && api.storage) {
        const payload = {};
        payload[key] = value;
        const primary = isSyncKey(key) && api.storage.sync ? api.storage.sync : api.storage.local;
        storageSet(primary, payload).then(function (ok) {
          if (!ok && primary === api.storage.sync && api.storage.local) {
            // Respaldo a storage.local si sync supera cuota de 8 KB
            storageSet(api.storage.local, payload).then(function (okLocal) {
              if (!okLocal) writeLocal();
            });
          } else if (!ok) {
            writeLocal();
          }
        });
        return;
      }
      writeLocal();
    }
  };

  function dispatchMessage(ctrl, msg, sendResponse) {
    if (!msg || typeof msg !== 'object') { sendResponse({ ok: false }); return; }
    if (msg.type === 'toggle-reader') {
      ctrl.toggleReader(true);
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'get-status') {
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'apply-preset' && msg.preset) {
      ctrl.applyPreset(msg.preset);
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'apply-circadian') {
      ctrl.applyCircadianNow();
      sendResponse({ ok: true, status: ctrl.getStatus() });
    } else if (msg.type === 'toggle-block-host') {
      const blocked = ctrl.toggleCurrentHostBlock(true);
      sendResponse({ ok: true, blocked: blocked, status: ctrl.getStatus() });
    } else if (msg.type === 'open-diag') {
      ctrl.toggleDiagPanel();
      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
  }

  // Registrar onMessage inmediatamente y encolar mensajes mientras termina hydrateStorage
  let readyCtrl = null;
  const pendingQueue = [];

  if (api && api.runtime && api.runtime.onMessage) {
    api.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
      if (!msg || typeof msg !== 'object') return;
      if (readyCtrl) {
        dispatchMessage(readyCtrl, msg, sendResponse);
        return false;
      }
      pendingQueue.push({ msg: msg, sendResponse: sendResponse });
      return true;
    });
  }

  function hydrateStorage() {
    if (!api || !api.storage) return Promise.resolve();
    const syncArea = api.storage.sync || api.storage.local;
    const localArea = api.storage.local;
    return Promise.all([
      storageGet(syncArea, [STORAGE_KEY, LEGACY_STORAGE_KEY]),
      storageGet(localArea, [STORAGE_KEY, LEGACY_STORAGE_KEY, PROGRESS_KEY, HIGHLIGHTS_KEY])
    ]).then(function (results) {
      const syncRes = results[0] || {};
      const localRes = results[1] || {};
      if (syncRes[STORAGE_KEY] !== undefined) memCache[STORAGE_KEY] = syncRes[STORAGE_KEY];
      else if (localRes[STORAGE_KEY] !== undefined) memCache[STORAGE_KEY] = localRes[STORAGE_KEY];
      if (syncRes[LEGACY_STORAGE_KEY] !== undefined) memCache[LEGACY_STORAGE_KEY] = syncRes[LEGACY_STORAGE_KEY];
      else if (localRes[LEGACY_STORAGE_KEY] !== undefined) memCache[LEGACY_STORAGE_KEY] = localRes[LEGACY_STORAGE_KEY];
      if (localRes[PROGRESS_KEY] !== undefined) memCache[PROGRESS_KEY] = localRes[PROGRESS_KEY];
      if (localRes[HIGHLIGHTS_KEY] !== undefined) memCache[HIGHLIGHTS_KEY] = localRes[HIGHLIGHTS_KEY];
    });
  }

  hydrateStorage().then(function () {
    const ctrl = initLamparaLectora({
      kind: 'extension-mv3',
      disableGlobalShortcut: false,
      storage: extStorage
    });
    readyCtrl = ctrl;
    window.__LAMPARA_LECTORA_CTRL__ = ctrl;
    window.__LAMPARA_LECTORA_BOOTING__ = false;

    while (pendingQueue.length) {
      const item = pendingQueue.shift();
      try { dispatchMessage(ctrl, item.msg, item.sendResponse); } catch (_) { /* nada */ }
    }

    // Procesar acción pendiente si se inyectó bajo demanda desde background.js
    if (window.__LAMPARA_PENDING_OPEN__) {
      window.__LAMPARA_PENDING_OPEN__ = false;
      ctrl.toggleReader(true);
    }
  });
})();

})();
