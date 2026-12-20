import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');

test('top app bar and pin rail share one solid chrome color', () => {
  assert.match(css, /--bar-bg:\s*#0d1a38/);
  assert.match(css, /\.app-bar-top\s*\{[^}]*background:\s*var\(--bar-bg\)/s);
  assert.match(css, /\.hub-rails\s*\{[^}]*background:\s*var\(--bar-bg\)/s);
  assert.match(css, /\.chrome-actions\s*\{[^}]*background:\s*var\(--bar-bg\)/s);
  assert.doesNotMatch(css, /linear-gradient\(180deg,\s*var\(--bar-bg-top\)/);
  assert.doesNotMatch(css, /\.hub-rails\s*\{[^}]*border-top:/s);
});
