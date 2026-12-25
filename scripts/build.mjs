#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version;

const CORE_FILES = [
  'src/core/config.js',
  'src/core/textures.js',
  'src/core/dom-utils.js',
  'src/core/extractor.js',
  'src/core/highlights.js',
  'src/core/styles.js',
  'src/core/markup.js',
  'src/core/reader.js'
];

const USERSCRIPT_BANNER = `// ==UserScript==
// @name         Lámpara de Lectura Nocturna
// @namespace    https://github.com/Stanyyer/lampara-lectora
// @version      ${VERSION}
// @description  Instrumento ergonómico de lectura modular con óptica parafoveal direccional (LTR/RTL), iluminación circadiana Dim-to-Warm, texturas procedurales 512px, espaciado WCAG 2.1, subrayado persistente en Markdown y extracción MathML/Shadow DOM.
// @author       Freebuff
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @noframes
// ==/UserScript==
`;

function stripModuleSyntax(source, relPath) {
  let out = source;
  // Eliminar imports multi-línea y de una sola línea
  out = out.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '');
  // Eliminar bloques `export { ... };`
  out = out.replace(/^export\s+\{[\s\S]*?\};\s*$/gm, '');
  // Convertir `export const/let/var/function` en declaraciones locales dentro del IIFE
  out = out.replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, '');
  return `\n  // === ${relPath} ===\n` + out.trim() + '\n';
}

function bundleTarget(adapterRelPath, headerComment) {
  const parts = [...CORE_FILES, adapterRelPath].map((rel) => {
    const abs = path.join(ROOT, rel);
    const raw = fs.readFileSync(abs, 'utf8');
    return stripModuleSyntax(raw, rel);
  });

  return `${headerComment}
(function () {
  'use strict';
${parts.join('\n')}
})();
`;
}

// Generador PNG puro (sin dependencias externas) para los iconos 16/48/128 de la extensión
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateIconPng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = size / 2;
  const cy = size * 0.62;
  const radius = size * 0.46;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter None
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      // Esquinas redondeadas
      const corner = size * 0.22;
      const dxCorner = Math.max(0, Math.abs(x + 0.5 - size / 2) - (size / 2 - corner));
      const dyCorner = Math.max(0, Math.abs(y + 0.5 - size / 2) - (size / 2 - corner));
      const distCorner = Math.hypot(dxCorner, dyCorner);
      if (distCorner > corner) {
        raw[px] = 0; raw[px + 1] = 0; raw[px + 2] = 0; raw[px + 3] = 0;
        continue;
      }

      // Fondo grafito nocturno + cono cálido ascendente desde la rendija de la lámpara
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      let r = 18;
      let g = 22;
      let b = 30;

      // Haz ascendente cónico
      if (y < cy + size * 0.06) {
        const upDist = Math.max(0.01, (cy - y) / size);
        const halfWidth = size * (0.14 + upDist * 0.72);
        const horiz = Math.max(0, 1 - Math.abs(dx) / halfWidth);
        const vert = Math.max(0, 1 - dist / (radius * 1.45));
        const glow = Math.pow(horiz, 1.4) * Math.pow(vert, 0.85);
        r += glow * 238;
        g += glow * 198;
        b += glow * 124;
      }

      // Barra metálica del carro en la parte inferior
      if (Math.abs(y - size * 0.69) <= Math.max(1, size * 0.045) && Math.abs(dx) <= size * 0.34) {
        r = 212; g = 184; b = 132;
      }

      // Rendija luminosa central
      if (Math.abs(y - size * 0.64) <= Math.max(1, size * 0.028) && Math.abs(dx) <= size * 0.16) {
        r = 255; g = 247; b = 224;
      }

      raw[px] = Math.min(255, Math.round(r));
      raw[px + 1] = Math.min(255, Math.round(g));
      raw[px + 2] = Math.min(255, Math.round(b));
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function build() {
  const distDir = path.join(ROOT, 'dist');
  const extDistDir = path.join(distDir, 'extension');
  const extIconsDistDir = path.join(extDistDir, 'icons');
  const extIconsSrcDir = path.join(ROOT, 'extension', 'icons');

  fs.mkdirSync(extIconsDistDir, { recursive: true });
  fs.mkdirSync(extIconsSrcDir, { recursive: true });

  // 1. Generar iconos PNG 16, 48 y 128
  for (const size of [16, 48, 128]) {
    const png = generateIconPng(size);
    fs.writeFileSync(path.join(extIconsSrcDir, `icon${size}.png`), png);
    fs.writeFileSync(path.join(extIconsDistDir, `icon${size}.png`), png);
  }

  // 2. Compilar Userscript Tampermonkey
  const userscriptCode = bundleTarget('src/adapters/userscript.js', USERSCRIPT_BANNER);
  const userscriptOut = path.join(distDir, 'lampara-lectora.user.js');
  fs.writeFileSync(userscriptOut, userscriptCode, 'utf8');

  // 3. Compilar Extensión Manifest V3
  const extContentCode = bundleTarget(
    'src/adapters/extension.js',
    `/* Lámpara de Lectura Nocturna v${VERSION} · Content Script (Manifest V3) */\n`
  );
  fs.writeFileSync(path.join(extDistDir, 'content.js'), extContentCode, 'utf8');

  for (const asset of ['manifest.json', 'background.js', 'popup.html', 'popup.css', 'popup.js']) {
    const src = path.join(ROOT, 'extension', asset);
    const dst = path.join(extDistDir, asset);
    let content = fs.readFileSync(src, 'utf8');
    if (asset === 'manifest.json') {
      const parsed = JSON.parse(content);
      parsed.version = VERSION;
      content = JSON.stringify(parsed, null, 2) + '\n';
    }
    fs.writeFileSync(dst, content, 'utf8');
  }

  console.log(`✔ Built v${VERSION}:`);
  console.log(`  - Userscript: ${path.relative(ROOT, userscriptOut)} (${(userscriptCode.length / 1024).toFixed(1)} KB)`);
  console.log(`  - Extension:  ${path.relative(ROOT, extDistDir)}/ (MV3 unpacked, ready to load)`);
}

build();
