#!/usr/bin/env node
/**
 * Attach AsperaHub-macOS-<version>.dmg (+ zip) to an existing master release and MERGE into latest.json.
 *
 * Hard rules (Linux fleet safety):
 *  - Never create a release without files.deb already present.
 *  - Never overwrite latest.json without preserving files.deb (and files.win if present).
 *  - Never replace scripts/publish-update.mjs (Linux .deb owner).
 *
 * Usage (CI on macos-latest, after Deploy Aspera Hub):
 *   npm run make:macos
 *   node scripts/publish-macos.mjs
 *
 * See docs/MACOS.md and docs/RELEASE-LINE.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  isMacosDmgArtifact,
  isMacosZipArtifact,
  mergeMacosIntoLatestManifest,
} from '../src/macosRelease.js';
import {
  MACOS_DMG_NAME_RE,
  MACOS_ZIP_NAME_RE,
  macosDmgFileName,
  macosZipFileName,
} from '../src/installerArtifactNames.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const GITHUB_SLUG = process.env.GITHUB_REPOSITORY || 'ramchandragada/AsperaDock';
const version = pkg.version;
const tag = `v${version}`;
const dmgName = macosDmgFileName(version);
const zipName = macosZipFileName(version);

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
const dmgs = walk(makeDir).filter((f) => /\.dmg$/i.test(f));
const zips = walk(makeDir).filter((f) => /\.zip$/i.test(f));
// Prefer finalized versioned DMG (Install.app inside).
const dmgSrc =
  dmgs.find((f) => path.basename(f).toLowerCase() === dmgName.toLowerCase()) ||
  dmgs.find((f) => MACOS_DMG_NAME_RE.test(path.basename(f))) ||
  dmgs[0] ||
  null;
const zipSrc =
  zips.find((f) => path.basename(f).toLowerCase() === zipName.toLowerCase()) ||
  zips.find((f) => MACOS_ZIP_NAME_RE.test(path.basename(f))) ||
  zips.find((f) => /darwin/i.test(f) && /arm64|aarch64/i.test(f)) ||
  zips.find((f) => /darwin/i.test(f)) ||
  zips[0] ||
  null;

if (!dmgSrc && !zipSrc) {
  console.error('No .dmg/.zip under out/make. Run npm run make:macos first.');
  process.exit(1);
}

const publishDir = path.join(root, 'out', 'publish-macos');
fs.mkdirSync(publishDir, { recursive: true });

const primaryName = dmgSrc ? dmgName : zipName;
const primarySrc = dmgSrc || zipSrc;
const primaryDest = path.join(publishDir, primaryName);
fs.copyFileSync(primarySrc, primaryDest);

const extraUploads = [];
if (dmgSrc && zipSrc) {
  const zipDest = path.join(publishDir, zipName);
  fs.copyFileSync(zipSrc, zipDest);
  extraUploads.push(zipDest);
}

const macMeta = {
  url: `https://github.com/${GITHUB_SLUG}/releases/download/${encodeURIComponent(tag)}/${primaryName}`,
  sha256: sha256(primaryDest),
  size: fs.statSync(primaryDest).size,
};
console.log(
  `+ mac: ${primaryName} from ${path.relative(root, primarySrc)} (${macMeta.sha256.slice(0, 12)}…, ${macMeta.size} bytes)`,
);

if (!isMacosZipArtifact(primaryDest) && !isMacosDmgArtifact(primaryDest)) {
  console.error('Refusing unexpected macOS artifact name');
  process.exit(1);
}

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
  console.error(`Refuse macOS publish: ${tag} has no .deb asset (Linux fleet safety).`);
  process.exit(1);
}

function downloadLatestJson() {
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
    throw new Error(`Could not download latest.json: ${dl.stderr || ''}`);
  }
  return JSON.parse(fs.readFileSync(path.join(publishDir, 'latest.json'), 'utf8'));
}

/**
 * Merge with short retries so a concurrent Windows publish cannot wipe files.mac
 * (and we never wipe files.win / files.deb).
 */
let merged;
let preservedWin = null;
for (let attempt = 1; attempt <= 6; attempt += 1) {
  const existing = downloadLatestJson();
  if (existing?.files?.win) preservedWin = existing.files.win;
  merged = mergeMacosIntoLatestManifest(existing, macMeta, {
    version,
    pub_date: new Date().toISOString(),
  });
  if (preservedWin && !merged.files.win) {
    merged.files.win = preservedWin;
  }
  fs.writeFileSync(
    path.join(publishDir, 'latest.json'),
    `${JSON.stringify(merged, null, 2)}\n`,
  );

  if (dryRun) {
    console.log('Dry run — not uploading.');
    console.log(JSON.stringify(merged.files, null, 2));
    process.exit(0);
  }

  if (attempt === 1) {
    run('gh', [
      'release',
      'upload',
      tag,
      primaryDest,
      ...extraUploads,
      '--repo',
      GITHUB_SLUG,
      '--clobber',
    ]);
  }

  run('gh', [
    'release',
    'upload',
    tag,
    path.join(publishDir, 'latest.json'),
    '--repo',
    GITHUB_SLUG,
    '--clobber',
  ]);

  // Verify public merge stuck (deb + mac; win if we knew about it).
  await new Promise((r) => setTimeout(r, 800 * attempt));
  const verify = downloadLatestJson();
  const okDeb = Boolean(verify?.files?.deb?.url);
  const okMac =
    String(verify?.files?.mac?.sha256 || '').toLowerCase() === macMeta.sha256;
  const okWin =
    !preservedWin ||
    String(verify?.files?.win?.sha256 || '').toLowerCase() ===
      String(preservedWin.sha256 || '').toLowerCase();
  if (okDeb && okMac && okWin) {
    console.log('✓ merged files.mac into latest.json (files.deb preserved)');
    if (verify.files.win) console.log('✓ files.win still present');
    console.log(`✓ macOS asset attached to ${tag}`);
    console.log(`  Artifact: ${macMeta.url}`);
    console.log('  Linux .deb left untouched.');
    process.exit(0);
  }
  console.warn(
    `Merge verify attempt ${attempt} incomplete (deb=${okDeb} mac=${okMac} win=${okWin}) — retrying…`,
  );
}

console.error('Failed to merge files.mac without losing fleet assets.');
process.exit(1);
