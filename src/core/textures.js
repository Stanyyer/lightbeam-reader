/* ------------------------------------------------------------------ *
 *  MÓDULO 2: MOTOR PROCEDURAL DE TEXTURAS 512×512 (0 PNG externos)
 * ------------------------------------------------------------------ */

import { clamp } from './config.js';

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
export function getPaperTextureUrl(kind, isDark) {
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

export function getMetalTextureUrl(kind) {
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
