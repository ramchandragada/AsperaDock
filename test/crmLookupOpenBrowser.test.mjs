import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mainSrc = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
const block =
  mainSrc.match(
    /crmLookupHandle\('crm-lookup:open-deal',\s*\(_e,\s*url\)\s*=>\s*\{([\s\S]*?)\n\}\);/,
  )?.[1] || '';

test('CRM lookup open-deal uses system browser, not Hub tab', () => {
  assert.match(block, /openExternalSafe\s*\(/);
  assert.doesNotMatch(block, /openUrlAsHubAppTab/);
  assert.doesNotMatch(block, /activateService/);
});
