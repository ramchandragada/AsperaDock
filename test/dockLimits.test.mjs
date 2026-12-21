import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MAX_APPS_TOTAL_CAP,
  MAX_APPS_TOTAL_DEFAULT,
  MAX_INSTANCES_PER_APP,
} from '../src/services.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('dock stays at 10 by default and Settings may raise it to 20', () => {
  assert.equal(MAX_APPS_TOTAL_DEFAULT, 10);
  assert.equal(MAX_APPS_TOTAL_CAP, 20);
  assert.equal(MAX_INSTANCES_PER_APP, 20);
  const store = fs.readFileSync(path.join(root, 'src/store.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const main = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
  assert.match(store, /maxAppsTotal:\s*MAX_APPS_TOTAL_DEFAULT/);
  assert.match(html, /id="set-max-apps"[^>]*min="10"[^>]*max="20"/);
  assert.match(html, /Each app, such as WhatsApp, Gmail, or Zoho Mail, can be added up to 20 times/);
  assert.match(main, /function maxAppsTotal\(/);
  assert.match(main, /totalAppCount\(\) >= maxAppsTotal\(\)/);
});
