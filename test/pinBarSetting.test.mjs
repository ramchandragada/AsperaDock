import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storeSrc = fs.readFileSync(path.join(root, 'src/store.js'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src/renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const defaultsBlock = storeSrc.match(/export const DEFAULTS = \{([\s\S]*?)\n\};/)?.[1] || '';

test('pinned chats bar is off by default and controlled from Settings', () => {
  assert.match(defaultsBlock, /showPinBar:\s*false/);
  assert.match(html, /id="set-show-pin-bar"/);
  assert.match(html, /Show pinned chats bar/);
  assert.match(renderer, /showPinBar: checked\('set-show-pin-bar'\)/);
  assert.match(renderer, /state\.settings\?\.showPinBar === true/);
  assert.match(renderer, /classList\.toggle\('hidden', !showPinBar\)/);
});
