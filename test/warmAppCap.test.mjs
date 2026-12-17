import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MAX_APPS_TOTAL,
  MAX_WARM_VIEWS_CAP,
  MAX_WARM_VIEWS_DEFAULT,
} from '../src/services.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('warm-app default stays 5 and Settings may raise the cap to the dock size', () => {
  assert.equal(MAX_WARM_VIEWS_DEFAULT, 5);
  assert.equal(MAX_WARM_VIEWS_CAP, 10);
  assert.equal(MAX_WARM_VIEWS_CAP, MAX_APPS_TOTAL);
});

test('Settings warm-app control clamps to the shared cap', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const renderer = fs.readFileSync(path.join(root, 'src/renderer.js'), 'utf8');
  assert.match(html, /id="set-max-warm"[^>]*max="10"/);
  assert.match(html, /Default is 5; you can raise up to 10 in Settings/);
  assert.match(renderer, /MAX_WARM_VIEWS_CAP/);
  assert.doesNotMatch(renderer, /Math\.min\(7,/);
});
