#!/usr/bin/env node
/**
 * Attach Windows Setup.exe to an existing master release and MERGE into latest.json.
 *
 * Hard rules (Linux fleet safety):
 *  - Never create a release without files.deb already present.
 *  - Never overwrite latest.json without preserving files.deb.
 *  - Never run as a replacement for scripts/publish-update.mjs (Linux .deb owner).
 *
 * Usage (CI on windows-latest, after Deploy Aspera Hub):
 *   npm run make -- --targets @electron-forge/maker-squirrel
 *   node scripts/publish-windows.mjs
 *
 * See docs/WINDOWS.md and docs/RELEASE-LINE.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  isWindowsSetupArtifact,
  mergeWindowsIntoLatestManifest,
} from '../src/windowsRelease.js';
import {
  WINDOWS_SETUP_NAME_RE,
  windowsSetupFileName,
} from '../src/installerArtifactNames.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const GITHUB_SLUG = process.env.GITHUB_REPOSITORY || 'ramchandragada/AsperaDock';
const version = pkg.version;
const tag = `v${version}`;
const setupName = windowsSetupFileName(version);

function arg(name, fallback = '') {
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (eq) return eq.slice(name.length + 3);
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const next = process.argv[i + 1];
  if (!next || next.startsWith('--')) return true;
  return next;
}

const dryRun = arg('dry-run', false) === true;

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full));
    else results.push(full);
  }
  return results;
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function ghPipe(args) {
  return spawnSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function run(cmd, args) {
  const result = spawnSync(cmd, args, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}

const makeDir = path.join(root, 'out', 'make');
const all = walk(makeDir);
const setup =
  all.find((f) => path.basename(f).toLowerCase() === setupName.toLowerCase()) ||
  all.find((f) => WINDOWS_SETUP_NAME_RE.test(path.basename(f)));
if (!setup) {
  console.error(
    `No ${setupName} (or AsperaHubSetup*.exe) under out/make. Run maker-squirrel on Windows first.`,
  );
  process.exit(1);
}

const extras = all.filter((f) => {
  const base = path.basename(f);
  return (
    base === 'RELEASES' ||
    /-full\.nupkg$/i.test(base) ||
    /-delta\.nupkg$/i.test(base)
  );
});

const publishDir = path.join(root, 'out', 'publish-windows');
fs.mkdirSync(publishDir, { recursive: true });
const setupDest = path.join(publishDir, setupName);
fs.copyFileSync(setup, setupDest);
const winMeta = {
  url: `https://github.com/${GITHUB_SLUG}/releases/download/${encodeURIComponent(tag)}/${setupName}`,
  sha256: sha256(setupDest),
  size: fs.statSync(setupDest).size,
};
console.log(`+ win: ${setupName} (${winMeta.sha256.slice(0, 12)}…, ${winMeta.size} bytes)`);

const extraDests = [];
for (const extra of extras) {
  const dest = path.join(publishDir, path.basename(extra));
  fs.copyFileSync(extra, dest);
  extraDests.push(dest);
  console.log(`+ squirrel: ${path.basename(extra)}`);
}

if (!isWindowsSetupArtifact(setupDest)) {
  console.error('Refusing unexpected Windows artifact name');
  process.exit(1);
}

// Load existing latest.json from the published Linux release (authoritative).
const view = ghPipe([
  'release',
  'view',
  tag,
  '--repo',
  GITHUB_SLUG,
  '--json',
  'assets,isDraft,tagName',
]);
if (view.status !== 0) {
  console.error(
    `Release ${tag} not found. Linux Deploy must publish the .deb first.\n${view.stderr || ''}`,
  );
  process.exit(1);
}

let release;
try {
  release = JSON.parse(view.stdout || '{}');
} catch {
  console.error('Could not parse release JSON');
  process.exit(1);
}

const assets = Array.isArray(release.assets) ? release.assets : [];
const hasDeb = assets.some((a) => String(a?.name || '').toLowerCase().endsWith('.deb'));
if (!hasDeb) {
  console.error(`Refuse Windows publish: ${tag} has no .deb asset (Linux fleet safety).`);
  process.exit(1);
}

const manifestAsset = assets.find((a) => String(a?.name || '') === 'latest.json');
if (!manifestAsset?.url && !manifestAsset?.apiUrl) {
  // gh JSON uses url for API; browser download via pattern.
}

const dl = ghPipe([
  'release',
  'download',
  tag,
  '--repo',
  GITHUB_SLUG,
  '--pattern',
  'latest.json',
  '--dir',
  publishDir,
  '--clobber',
]);
if (dl.status !== 0) {
  console.error(`Could not download existing latest.json from ${tag}:\n${dl.stderr || ''}`);
  process.exit(1);
}

const existingPath = path.join(publishDir, 'latest.json');
function loadLatest() {
  return JSON.parse(fs.readFileSync(existingPath, 'utf8'));
}

let preservedMac = null;
let merged;
for (let attempt = 1; attempt <= 6; attempt += 1) {
  if (attempt > 1) {
    const dlAgain = ghPipe([
      'release',
      'download',
      tag,
      '--repo',
      GITHUB_SLUG,
      '--pattern',
      'latest.json',
      '--dir',
      publishDir,
      '--clobber',
    ]);
    if (dlAgain.status !== 0) {
      console.error(dlAgain.stderr || 're-download latest.json failed');
      process.exit(1);
    }
  }
  const existing = loadLatest();
  if (existing?.files?.mac) preservedMac = existing.files.mac;
  try {
    merged = mergeWindowsIntoLatestManifest(existing, winMeta, {
      version,
      pub_date: new Date().toISOString(),
    });
  } catch (error) {
    console.error(String(error?.message || error));
    process.exit(1);
  }
  if (preservedMac && !merged.files.mac) merged.files.mac = preservedMac;
  fs.writeFileSync(existingPath, `${JSON.stringify(merged, null, 2)}\n`);

  if (dryRun) {
    console.log('Dry run — not uploading.');
    process.exit(0);
  }

  if (attempt === 1) {
    run('gh', [
      'release',
      'upload',
      tag,
      setupDest,
      ...extraDests,
      '--repo',
      GITHUB_SLUG,
      '--clobber',
    ]);
  }
  run('gh', [
    'release',
    'upload',
    tag,
    existingPath,
    '--repo',
    GITHUB_SLUG,
    '--clobber',
  ]);

  // Brief pause then confirm deb+win survived (and mac if we knew it).
  spawnSync(process.execPath, ['-e', `setTimeout(()=>{}, ${600 * attempt})`], {
    stdio: 'ignore',
  });
  const verifyDl = ghPipe([
    'release',
    'download',
    tag,
    '--repo',
    GITHUB_SLUG,
    '--pattern',
    'latest.json',
    '--dir',
    publishDir,
    '--clobber',
  ]);
  if (verifyDl.status !== 0) continue;
  const verify = loadLatest();
  const okDeb = Boolean(verify?.files?.deb?.url);
  const okWin =
    String(verify?.files?.win?.sha256 || '').toLowerCase() === winMeta.sha256;
  const okMac =
    !preservedMac ||
    String(verify?.files?.mac?.sha256 || '').toLowerCase() ===
      String(preservedMac.sha256 || '').toLowerCase();
  if (okDeb && okWin && okMac) {
    console.log('✓ merged files.win into latest.json (files.deb preserved)');
    if (verify.files.mac) console.log('✓ files.mac still present');
    console.log(`✓ Windows assets attached to ${tag}`);
    console.log(`  Setup: ${winMeta.url}`);
    console.log('  Linux .deb left untouched.');
    process.exit(0);
  }
  console.warn(
    `Windows merge verify attempt ${attempt} incomplete — retrying…`,
  );
}

console.error('Failed to merge files.win without losing fleet assets.');
process.exit(1);
