import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const storeSrc = fs.readFileSync(path.join(root, 'src/store.js'), 'utf8');
const sentrySrc = fs.readFileSync(path.join(root, 'src/sentryMain.js'), 'utf8');
const website = fs.readFileSync(path.join(root, 'website/index.html'), 'utf8');

test('error reporting defaults to opt-in off', () => {
  assert.match(storeSrc, /errorReportingEnabled:\s*false/);
  assert.match(storeSrc, /errorReportTarget:\s*'none'/);
});

test('initSentryMain requires explicit opt-in', () => {
  assert.match(sentrySrc, /errorReportingEnabled !== true/);
  assert.match(sentrySrc, /Opt-in only/);
});

test('website download buttons have real hrefs in HTML', () => {
  for (const id of [
    'platformDownload',
    'closeLinux',
    'closeWindows',
    'closeMac',
    'dlgLinux',
    'dlgWindows',
    'dlgMac',
  ]) {
    const re = new RegExp(`id="${id}"[^>]*href="(https://[^"]+)"`);
    const m = website.match(re);
    assert.ok(m, `${id} missing real href`);
    assert.match(m[1], /github\.com\/ramchandragada\/AsperaDock\/releases/);
  }
  assert.doesNotMatch(website, /Offline release preview/);
  assert.doesNotMatch(website, /\[share-2\]/);
  assert.match(website, /Ferdium \/ Rambox \/ Franz/);
  assert.match(website, /Intel Mac/);
  assert.match(website, /platformSha/);
  // Interactive hero demo is the product preview — no duplicate static Hub screenshot on the homepage.
  assert.match(website, /id="demo"/);
  assert.doesNotMatch(website, /id="product-shot"/);
  assert.doesNotMatch(website, /assets\/screenshots\/asperahub-desktop\.png/);
});
