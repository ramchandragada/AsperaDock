#!/usr/bin/env node
/**
 * Build Windows installer assets from the raster brand icons:
 *  - assets/icon.ico — multi-size ICO (16…256) for Setup.exe / shortcuts
 *  - website/assets/icon.ico — same file for Squirrel iconUrl (Control Panel)
 *
 * The animated assets/install-spinner.gif is curated separately (Aspera Hub
 * branded pulse). Regenerate that GIF with scripts/gen-install-spinner.py when
 * the mark changes.
 *
 * Run: node scripts/render-windows-installer-assets.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = join(root, 'assets');
const websiteAssets = join(root, 'website', 'assets');
const sizes = [16, 24, 32, 48, 64, 128, 256];

function writeIco(path, pngBuffers) {
  // ICONDIR: reserved(2) + type(2)=1 + count(2)
  const count = pngBuffers.length;
  let offset = 6 + 16 * count;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries = [];
  for (const { size, data } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bit count
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }

  writeFileSync(path, Buffer.concat([header, ...entries, ...pngBuffers.map((p) => p.data)]));
}

mkdirSync(websiteAssets, { recursive: true });

const pngBuffers = sizes.map((size) => {
  const file = join(assetsDir, `icon-${size}.png`);
  if (!existsSync(file)) {
    throw new Error(`Missing ${file} — run scripts/render-brand-icons.mjs first`);
  }
  const data = readFileSync(file);
  if (data.subarray(0, 8).toString('binary') !== '\x89PNG\r\n\x1a\n') {
    throw new Error(`${file} is not a PNG`);
  }
  return { size, data };
});

const icoPath = join(assetsDir, 'icon.ico');
writeIco(icoPath, pngBuffers);
copyFileSync(icoPath, join(websiteAssets, 'icon.ico'));
console.log(`wrote ${icoPath} (${sizes.join(', ')} px)`);
console.log(`wrote ${join(websiteAssets, 'icon.ico')}`);

const gif = join(assetsDir, 'install-spinner.gif');
if (!existsSync(gif)) {
  console.warn('Missing assets/install-spinner.gif — Squirrel will fall back to Electron default.');
} else {
  console.log(`ok ${gif}`);
}
