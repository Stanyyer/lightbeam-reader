/* ------------------------------------------------------------------ *
 *  MÓDULO 1: CONFIGURACIÓN, PRESETS, ÓPTICA DIRECCIONAL Y CIRCADIANA
 * ------------------------------------------------------------------ */

export const VERSION = '4.2.1';
export const STORAGE_KEY = 'lampara-lectora.settings.v4';
export const LEGACY_STORAGE_KEY = 'lampara-lectora.settings.v3';
export const PROGRESS_KEY = 'lampara-lectora.progress.v1';
export const HIGHLIGHTS_KEY = 'lampara-lectora.highlights.v1';
export const MAX_SAVED_URLS = 60;

export const UI_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
export const UI_MONO = "'JetBrains Mono', 'IBM Plex Mono', 'Courier Prime', 'Courier New', monospace";

export const FONT_STACKS = Object.freeze({
  sans: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
  serif: "'Charter', 'Iowan Old Style', 'Georgia', 'Cambria', serif",
  mono: "'Courier Prime', 'IBM Plex Mono', 'Courier New', monospace"
});

// Superficies de papel con polaridad explícita (Piepenbrock et al., 2014)
export const PAPER_MODULES = Object.freeze({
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
export const LIGHT_TEMP_MODULES = Object.freeze({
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

export const HARDWARE_MODULES = Object.freeze({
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
export const PRESETS = Object.freeze({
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
      lightTemp: 'neutral_white', lampOn: true, lampIntensity: 85,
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
export const LEGACY_PRESET_MAP = Object.freeze({
  studio: 'studio_night',
  cotton_book: 'sepia_warm',
  vintage: 'sepia_warm',
  night_calm: 'studio_night'
});

export function resolvePresetKey(key) {
  if (key && Object.prototype.hasOwnProperty.call(PRESETS, key)) return key;
  if (key && Object.prototype.hasOwnProperty.call(LEGACY_PRESET_MAP, key)) return LEGACY_PRESET_MAP[key];
  return null;
}

// Perfil horario circadiano (Consenso Brown et al., 2022 - PLOS Biology)
export function resolveCircadianPresetKey(hour) {
  const h = Number.isFinite(hour) ? hour : new Date().getHours();
  if (h >= 7 && h < 17) return 'daylight';
  if (h >= 17 && h < 20) return 'sepia_warm';
  if (h >= 20 && h < 22) return 'studio_night';
  return 'oled_night';
}

export const WCAG_SPACING_PATCH = Object.freeze({
  fontFamily: 'sans',
  lineHeight: 1.85,
  letterSpacing: 0.12,
  wordSpacing: 0.16,
  paragraphSpacing: 2.0,
  sheetWidth: 62
});

export const PAPER_TEXTURES = ['none', 'cotton', 'laid', 'linen'];
export const PAGE_LAYOUTS = ['sheet', 'infinite'];
// 3 guías coherentes con su luz física (se retira thin_ruler y se migra a classic_carriage)
export const RAIL_STYLES = ['classic_carriage', 'top_bar', 'hidden'];
export const PAUSE_STYLES = ['fast', 'natural', 'calm'];
export const PAUSE_MULTIPLIERS = Object.freeze({
  fast: 0.72,
  natural: 1.0,
  calm: 1.38
});
export const FONTS = ['sans', 'serif', 'mono'];

// 3 modos primarios claros en el panel (manteniendo 'paragraph' soportado internamente/migrado)
export const SWEEP_MODES = ['band', 'paragraph', 'sweep', 'pointer'];

const LEGACY_MODE_MAP = Object.freeze({
  lectern: 'band',
  center: 'band',
  teleprompter: 'sweep'
});

const LEGACY_RAIL_MAP = Object.freeze({
  thin_ruler: 'classic_carriage'
});

export const MODE_LABELS = Object.freeze({
  band: 'Banda',
  paragraph: 'Párrafo',
  sweep: 'Barrido',
  pointer: 'Puntero'
});

export const MODE_DESCS = Object.freeze({
  band: 'Ilumina la franja que estás leyendo con atenuación suave arriba y abajo.',
  paragraph: 'Destaca completo el párrafo activo y atenúa el resto.',
  sweep: 'Avanza línea por línea a tu ritmo (Espacio para iniciar o pausar).',
  pointer: 'El foco de luz sigue suavemente el cursor del ratón.'
});

export const DEFAULTS = Object.freeze({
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

export const LIMITS = Object.freeze({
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
export const LIGHT_PRESETS = [
  { value: 30, label: 'Luz íntima (30%)' },
  { value: 65, label: 'Luz serena (65%)' },
  { value: 90, label: 'Luz plena (90%)' },
  { value: 125, label: 'Luz alta (125%)' }
];

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHost(raw) {
  let h = String(raw || '').trim().toLowerCase();
  h = h.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '').replace(/^www\./, '');
  return h;
}

export function normalizeSweepMode(raw) {
  if (SWEEP_MODES.indexOf(raw) !== -1) return raw;
  if (raw && Object.prototype.hasOwnProperty.call(LEGACY_MODE_MAP, raw)) return LEGACY_MODE_MAP[raw];
  return DEFAULTS.sweepMode;
}

export function normalizeRailStyle(raw) {
  if (RAIL_STYLES.indexOf(raw) !== -1) return raw;
  if (raw && Object.prototype.hasOwnProperty.call(LEGACY_RAIL_MAP, raw)) return LEGACY_RAIL_MAP[raw];
  return DEFAULTS.railStyle;
}

/**
 * Calcula la pausa humana adaptativa al cambiar de párrafo/bloque según el tipo
 * de bloque previo, su longitud en líneas y la puntuación final.
 */
export function computeAdaptiveBlockPause(prevInfo, paceScale, pauseStyle) {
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

export function sanitizeSettings(raw) {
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
export function computeEffectiveLightColor(lightTempKey, intensityPct, dimToWarm) {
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
export function describeSurroundContrast(val) {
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
export function computeOptics(settings, paper, isRtl) {
  const dirSign = isRtl ? -1 : 1;
  const gain = clamp((Number(settings.lampIntensity) || 90) / 100, 0.15, 1.40);

  // En papel oscuro/OLED usamos curva de raíz suave para que el haz cálido sea claramente visible
  // incluso al 45-65% de intensidad sin deslumbrar la retina.
  const realBoost = paper.isDarkPaper
    ? clamp(0.16 + Math.pow(gain, 0.78) * 0.24, 0.14, 0.46)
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

  // Halo dedicado de banda en papel oscuro/OLED para iluminar suavemente el fondo tras la línea activa
  const darkBandGlow = paper.isDarkPaper
    ? clamp(0.11 + gain * 0.16, 0.10, 0.32)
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
