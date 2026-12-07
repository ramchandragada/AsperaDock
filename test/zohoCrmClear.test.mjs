import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mainSrc = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
const clearBlock =
  mainSrc.match(/dockHandle\('dock:zoho-crm-clear',\s*\(\)\s*=>\s*\{([\s\S]*?)\n\}\);/)?.[1] ||
  '';

test('zoho-crm-clear wipes fleet URL, fleet token, and local Zoho auth', () => {
  assert.match(clearBlock, /clearZohoCrmAuth\s*\(/);
  assert.match(clearBlock, /clearZohoCrmFleetToken\s*\(/);
  assert.match(clearBlock, /zohoCrmFleetUrl:\s*''/);
  assert.match(clearBlock, /zohoCrmFleetSyncedAt:\s*''/);
  assert.match(mainSrc, /clearZohoCrmFleetToken/);
});
