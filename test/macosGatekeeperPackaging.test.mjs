import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, accessSync, constants } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const macDir = join(root, 'packaging', 'macos');

test('macOS double-click Install.app source ships', () => {
  const script = join(macDir, 'Install Aspera Hub.applescript');
  assert.ok(existsSync(script), 'Install Aspera Hub.applescript missing');
  const body = readFileSync(script, 'utf8');
  assert.match(body, /xattr -cr/);
  assert.match(body, /Aspera Hub\.app/);
  assert.match(body, /\/Applications/);
});

test('macOS .command fallback still clears quarantine', () => {
  const cmd = join(macDir, 'Install Aspera Hub.command');
  assert.ok(existsSync(cmd), 'Install Aspera Hub.command missing');
  accessSync(cmd, constants.R_OK);
  const body = readFileSync(cmd, 'utf8');
  assert.match(body, /xattr -cr/);
});

test('macOS README documents Sequoia Open Anyway install', () => {
  const readme = readFileSync(join(macDir, 'README.txt'), 'utf8');
  assert.match(readme, /Control-click/i);
  assert.match(readme, /Install Aspera Hub/);
  assert.match(readme, /Open Anyway/);
  assert.match(readme, /malware|damaged/i);
});

test('Install AppleScript clears quarantine after copy only', () => {
  const body = readFileSync(join(macDir, 'Install Aspera Hub.applescript'), 'utf8');
  assert.match(body, /ditto/);
  assert.match(body, /xattr -cr.*dest|quoted form of dest/);
  assert.match(body, /Open Anyway/);
  assert.match(body, /1–2 minutes|1-2 minutes/);
  assert.doesNotMatch(body, /xattr -cr " & quoted form of hubApp/);
});

test('forge enables ad-hoc osxSign for darwin packaging', () => {
  const forge = readFileSync(join(root, 'forge.config.js'), 'utf8');
  assert.match(forge, /osxSign/);
  assert.match(forge, /identity:\s*['"]-['"]/);
  assert.match(forge, /CFBundleDisplayName:\s*['"]Aspera Hub['"]/);
});

test('macos workflow builds DMG with Install.app', () => {
  const yml = readFileSync(join(root, '.github/workflows/macos.yml'), 'utf8');
  assert.match(yml, /macos-finalize-zip\.mjs/);
  assert.match(yml, /AsperaHub-macOS-\*\.dmg/);
  const finalize = readFileSync(
    join(root, 'scripts/macos-finalize-zip.mjs'),
    'utf8',
  );
  assert.match(finalize, /osacompile/);
  assert.match(finalize, /hdiutil/);
  assert.match(finalize, /Install Aspera Hub\.app/);
  assert.match(finalize, /AsperaHub-macOS-\$\{version\}\.dmg|dmgName/);
});

test('forge Setup.exe name includes package version', () => {
  const forge = readFileSync(join(root, 'forge.config.js'), 'utf8');
  assert.match(forge, /AsperaHubSetup-\$\{hubVersion\}\.exe/);
});
