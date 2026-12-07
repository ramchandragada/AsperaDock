#!/usr/bin/env node
/**
 * After electron-forge maker-zip on macOS:
 *  1. Ad-hoc codesign Aspera Hub.app
 *  2. Compile double-click Install Aspera Hub.app (no Terminal)
 *  3. Build AsperaHub-macOS-<version>.dmg for Finder-friendly install
 *
 * Run only on darwin CI/runners. No-op elsewhere.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packagingMac = path.join(root, 'packaging', 'macos');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = String(pkg.version || '').replace(/^v/i, '');
const dmgName = `AsperaHub-macOS-${version}.dmg`;
const zipName = `AsperaHub-macOS-${version}.zip`;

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

const signHub = spawnSync(
  'codesign',
  ['--force', '--deep', '--sign', '-', appPath],
  { encoding: 'utf8' },
);
if (signHub.status === 0) {
  console.log(`codesign ad-hoc: ${appName}`);
} else {
  console.warn(`codesign warning: ${(signHub.stderr || signHub.stdout || '').trim()}`);
}

// Double-click installer (.app) — primary UX for non-technical users.
const installerApp = path.join(stage, 'Install Aspera Hub.app');
const applescript = path.join(packagingMac, 'Install Aspera Hub.applescript');
if (!fs.existsSync(applescript)) {
  console.error('Missing', applescript);
  process.exit(1);
}
fs.rmSync(installerApp, { recursive: true, force: true });
run('osacompile', ['-o', installerApp, applescript]);
const signInst = spawnSync(
  'codesign',
  ['--force', '--deep', '--sign', '-', installerApp],
  { encoding: 'utf8' },
);
if (signInst.status === 0) {
  console.log('codesign ad-hoc: Install Aspera Hub.app');
} else {
  console.warn(`codesign installer warning: ${(signInst.stderr || signInst.stdout || '').trim()}`);
}

// Keep a .command fallback for advanced users / automation.
fs.copyFileSync(
  path.join(packagingMac, 'Install Aspera Hub.command'),
  path.join(stage, 'Install Aspera Hub.command'),
);
fs.chmodSync(path.join(stage, 'Install Aspera Hub.command'), 0o755);
fs.copyFileSync(path.join(packagingMac, 'README.txt'), path.join(stage, 'README.txt'));

// DMG: open → Install Aspera Hub (no Terminal). Filename includes version.
const outDmg = path.join(makeDir, dmgName);
const outZip = path.join(makeDir, zipName);
const legacyUnversioned = [
  path.join(makeDir, 'AsperaHub-macOS.dmg'),
  path.join(makeDir, 'AsperaHub-macOS.zip'),
];
for (const old of [...zips, outDmg, outZip, ...legacyUnversioned]) {
  try {
    fs.rmSync(old, { force: true, recursive: true });
  } catch {
    // ignore
  }
}

run('hdiutil', [
  'create',
  '-volname',
  'Aspera Hub',
  '-srcfolder',
  stage,
  '-ov',
  '-format',
  'UDZO',
  outDmg,
]);
console.log(`wrote ${path.relative(root, outDmg)}`);

// Also keep a zip with the same contents (updater / mirrors).
run(
  'zip',
  [
    '-r',
    '-y',
    outZip,
    appName,
    'Install Aspera Hub.app',
    'Install Aspera Hub.command',
    'README.txt',
  ],
  { cwd: stage },
);
console.log(`wrote ${path.relative(root, outZip)}`);
