/* ------------------------------------------------------------------ *
 *  MÓDULO 6: HOJA DE ESTILOS AISLADA (Shadow DOM, Óptica + Dashboard)
 * ------------------------------------------------------------------ */

import { FONT_STACKS, UI_MONO, UI_SANS } from './config.js';

export function buildReaderStyles() {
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
