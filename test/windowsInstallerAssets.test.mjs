import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('Windows icon.ico has multi-size entries for Setup/shortcuts', () => {
  const ico = readFileSync(join(root, 'assets', 'icon.ico'));
  const type = ico.readUInt16LE(2);
  const count = ico.readUInt16LE(4);
  assert.equal(type, 1);
  assert.ok(count >= 5, `expected ≥5 icon sizes, got ${count}`);

  const sizes = new Set();
  let offset = 6;
  for (let i = 0; i < count; i += 1) {
    const w = ico.readUInt8(offset) || 256;
    const h = ico.readUInt8(offset + 1) || 256;
    const bytes = ico.readUInt32LE(offset + 8);
    const imageOffset = ico.readUInt32LE(offset + 12);
    assert.equal(w, h);
    assert.ok(bytes > 50);
    assert.deepEqual(
      [...ico.subarray(imageOffset, imageOffset + 8)],
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    );
    sizes.add(w);
    offset += 16;
  }
  for (const need of [16, 32, 48, 256]) {
    assert.ok(sizes.has(need), `missing ${need}px icon entry`);
  }
});

test('Squirrel loadingGif exists and is a GIF', () => {
  const gifPath = join(root, 'assets', 'install-spinner.gif');
  assert.ok(existsSync(gifPath), 'assets/install-spinner.gif missing');
  const gif = readFileSync(gifPath);
  assert.equal(gif.subarray(0, 6).toString('ascii'), 'GIF89a');
  assert.ok(gif.length > 1000, 'install spinner looks empty');
});

test('website hosts icon.ico for Squirrel iconUrl', () => {
  const web = readFileSync(join(root, 'website', 'assets', 'icon.ico'));
  const app = readFileSync(join(root, 'assets', 'icon.ico'));
  assert.deepEqual(web, app);
});
