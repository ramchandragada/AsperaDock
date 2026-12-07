#!/usr/bin/env node
/**
 * After electron-forge maker-zip on macOS:
 *  1. Ad-hoc codesign the .app (deep) so Gatekeeper is less angry
 *  2. Bundle Install Aspera Hub.command + README next to the .app
 *  3. Rewrite AsperaHub-macOS.zip for publish-macos.mjs
 *
 * Run only on darwin CI/runners. No-op elsewhere.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (r.status !== 0) {
    const err = (r.stderr || r.stdout || '').trim();
    throw new Error(`${cmd} ${args.join(' ')} failed: ${err || r.status}`);
  }
  return r;
}

if (process.platform !== 'darwin') {
  console.log('macos-finalize-zip: skip (not darwin)');
  process.exit(0);
}

const makeDir = path.join(root, 'out', 'make');
const zips = walk(makeDir).filter((f) => /\.zip$/i.test(f));
if (!zips.length) {
  console.error('No zip under out/make — run maker-zip first');
  process.exit(1);
}

const zipSrc =
  zips.find((f) => /darwin/i.test(f) && /arm64|aarch64/i.test(f)) ||
  zips.find((f) => /darwin/i.test(f)) ||
  zips[0];

const stage = path.join(root, 'out', 'macos-stage');
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });

run('ditto', ['-x', '-k', zipSrc, stage]);
const appName = fs.readdirSync(stage).find((n) => n.endsWith('.app'));
if (!appName) {
  console.error('No .app inside zip', zipSrc);
  process.exit(1);
}
const appPath = path.join(stage, appName);

const sign = spawnSync(
  'codesign',
  ['--force', '--deep', '--sign', '-', appPath],
  { encoding: 'utf8' },
);
if (sign.status === 0) {
  console.log(`codesign ad-hoc: ${appName}`);
} else {
  console.warn(`codesign warning: ${(sign.stderr || sign.stdout || '').trim()}`);
}

const packagingMac = path.join(root, 'packaging', 'macos');
fs.copyFileSync(
  path.join(packagingMac, 'Install Aspera Hub.command'),
  path.join(stage, 'Install Aspera Hub.command'),
);
fs.chmodSync(path.join(stage, 'Install Aspera Hub.command'), 0o755);
fs.copyFileSync(
  path.join(packagingMac, 'README.txt'),
  path.join(stage, 'README.txt'),
);

const outZip = path.join(makeDir, 'AsperaHub-macOS.zip');
for (const old of zips) {
  fs.rmSync(old, { force: true });
}
run(
  'zip',
  ['-r', '-y', outZip, appName, 'Install Aspera Hub.command', 'README.txt'],
  { cwd: stage },
);

console.log(`wrote ${path.relative(root, outZip)}`);
