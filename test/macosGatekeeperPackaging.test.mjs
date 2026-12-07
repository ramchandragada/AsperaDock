import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, accessSync, constants } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const macDir = join(root, 'packaging', 'macos');

test('macOS Gatekeeper installer script ships next to the app', () => {
  const cmd = join(macDir, 'Install Aspera Hub.command');
  assert.ok(existsSync(cmd), 'Install Aspera Hub.command missing');
  accessSync(cmd, constants.R_OK);
  const body = readFileSync(cmd, 'utf8');
  assert.match(body, /xattr -cr/);
  assert.match(body, /Aspera Hub\.app/);
  assert.match(body, /\/Applications/);
});

test('macOS README documents the damaged / Bin message', () => {
  const readme = readFileSync(join(macDir, 'README.txt'), 'utf8');
  assert.match(readme, /damaged/i);
  assert.match(readme, /Bin|Trash/i);
  assert.match(readme, /xattr -cr/);
});

test('forge enables ad-hoc osxSign for darwin packaging', () => {
  const forge = readFileSync(join(root, 'forge.config.js'), 'utf8');
  assert.match(forge, /osxSign/);
  assert.match(forge, /identity:\s*['"]-['"]/);
  assert.match(forge, /CFBundleDisplayName:\s*['"]Aspera Hub['"]/);
});

test('macos workflow finalizes zip before upload', () => {
  const yml = readFileSync(join(root, '.github/workflows/macos.yml'), 'utf8');
  assert.match(yml, /macos-finalize-zip\.mjs/);
  assert.match(yml, /AsperaHub-macOS\.zip/);
});
