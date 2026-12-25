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

const ICON_SIZES = [16, 32, 48, 96, 128];

const USERSCRIPT_BANNER = `// ==UserScript==
// @name         Lightbeam Reader
// @namespace    https://github.com/Stanyyer/lightbeam-reader
// @version      ${VERSION}
// @description  Convierte cualquier artículo web en una hoja cómoda de leer con luz cálida, sepia, modo oscuro OLED, subrayados y voz sincronizada.
// @author       Stanyyer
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
  out = out.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '');
  out = out.replace(/^export\s+\{[\s\S]*?\};\s*$/gm, '');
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

// Empaquetador ZIP/XPI puro en Node.js (0 dependencias externas)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFilesRecursive(baseDir, relPrefix = '') {
  const entries = [];
  for (const name of fs.readdirSync(baseDir).sort()) {
    const full = path.join(baseDir, name);
    const rel = relPrefix ? `${relPrefix}/${name}` : name;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      entries.push(...collectFilesRecursive(full, rel));
    } else {
      entries.push({ rel, data: fs.readFileSync(full) });
    }
  }
  return entries;
}

function createZipFromDir(sourceDir, outFile) {
  const files = collectFilesRecursive(sourceDir);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.rel, 'utf8');
    const crc = crc32(file.data);
    const deflated = zlib.deflateRawSync(file.data, { level: 9 });
    const useDeflate = deflated.length < file.data.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? deflated : file.data;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x0021, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(file.data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);
    localParts.push(localHeader, nameBuf, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x0021, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(file.data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    centralParts.push(centralHeader, nameBuf);

    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, Buffer.concat([...localParts, centralBuf, eocd]));
}

function buildExtensionTarget(targetName, outDir, contentCode, baseManifest) {
  const iconsDir = path.join(outDir, 'icons');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(iconsDir, { recursive: true });

  // Copiar iconos PNG 3D reales
  for (const size of ICON_SIZES) {
    const srcIcon = path.join(ROOT, 'extension', 'icons', `icon${size}.png`);
    if (!fs.existsSync(srcIcon)) {
      throw new Error(`Missing icon asset: ${srcIcon}`);
    }
    fs.copyFileSync(srcIcon, path.join(iconsDir, `icon${size}.png`));
  }

  // Escribir content.js
  fs.writeFileSync(path.join(outDir, 'content.js'), contentCode, 'utf8');

  // Copiar background y popup
  for (const asset of ['background.js', 'popup.html', 'popup.css', 'popup.js']) {
    fs.copyFileSync(path.join(ROOT, 'extension', asset), path.join(outDir, asset));
  }

  // Generar manifest específico del navegador
  const manifest = JSON.parse(JSON.stringify(baseManifest));
  manifest.version = VERSION;

  if (targetName === 'firefox') {
    manifest.background = {
      scripts: ['background.js']
    };
    manifest.browser_specific_settings = {
      gecko: {
        id: 'lightbeam-reader@stanyyer.github.io',
        strict_min_version: '109.0',
        data_collection_permissions: {
          required: ['none']
        }
      }
    };
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

function build() {
  const distDir = path.join(ROOT, 'dist');
  const legacyExtDir = path.join(distDir, 'extension');
  if (fs.existsSync(legacyExtDir)) fs.rmSync(legacyExtDir, { recursive: true, force: true });
  const legacyUserscript = path.join(distDir, 'lampara-lectora.user.js');
  if (fs.existsSync(legacyUserscript)) fs.rmSync(legacyUserscript, { force: true });

  const chromiumDir = path.join(distDir, 'chromium');
  const firefoxDir = path.join(distDir, 'firefox');
  const packagesDir = path.join(distDir, 'packages');

  fs.mkdirSync(distDir, { recursive: true });
  fs.rmSync(packagesDir, { recursive: true, force: true });
  fs.mkdirSync(packagesDir, { recursive: true });

  // 1. Compilar Userscript Tampermonkey
  const userscriptCode = bundleTarget('src/adapters/userscript.js', USERSCRIPT_BANNER);
  const userscriptOut = path.join(distDir, 'lightbeam-reader.user.js');
  fs.writeFileSync(userscriptOut, userscriptCode, 'utf8');

  // 2. Compilar Content Script compartido para extensiones
  const extContentCode = bundleTarget(
    'src/adapters/extension.js',
    `/* Lightbeam Reader v${VERSION} · Content Script (Manifest V3) */\n`
  );
  const baseManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'extension', 'manifest.json'), 'utf8'));

  // 3. Compilar target Chromium (Chrome / Edge / Brave / Opera / Vivaldi)
  buildExtensionTarget('chromium', chromiumDir, extContentCode, baseManifest);
  const chromiumZip = path.join(packagesDir, `lightbeam-reader-chromium-v${VERSION}.zip`);
  createZipFromDir(chromiumDir, chromiumZip);

  // 4. Compilar target Firefox (Gecko MV3 109+)
  buildExtensionTarget('firefox', firefoxDir, extContentCode, baseManifest);
  const firefoxXpi = path.join(packagesDir, `lightbeam-reader-firefox-v${VERSION}.xpi`);
  createZipFromDir(firefoxDir, firefoxXpi);

  console.log(`✔ Built v${VERSION}:`);
  console.log(`  - Userscript: ${path.relative(ROOT, userscriptOut)} (${(userscriptCode.length / 1024).toFixed(1)} KB)`);
  console.log(`  - Chromium:   ${path.relative(ROOT, chromiumDir)}/ + ${path.relative(ROOT, chromiumZip)} (${(fs.statSync(chromiumZip).size / 1024).toFixed(1)} KB)`);
  console.log(`  - Firefox:    ${path.relative(ROOT, firefoxDir)}/ + ${path.relative(ROOT, firefoxXpi)} (${(fs.statSync(firefoxXpi).size / 1024).toFixed(1)} KB)`);
}

build();
