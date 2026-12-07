import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveLinkHandling } from '../src/linkHandling.js';
import { getChromeMetrics, TOP_APP_BAR_SMALL } from '../src/services.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const storeSrc = fs.readFileSync(path.join(root, 'src/store.js'), 'utf8');
const defaultsBlock = storeSrc.match(/export const DEFAULTS = \{([\s\S]*?)\n\};/)?.[1] || '';

test('first-install DEFAULTS: light theme, ultra compact, small icons, ask links', () => {
  assert.match(defaultsBlock, /theme:\s*'light'/);
  assert.match(defaultsBlock, /density:\s*'compact'/);
  assert.match(defaultsBlock, /appIconSize:\s*'small'/);
  assert.match(defaultsBlock, /linkHandling:\s*'ask'/);
  // Skip legacy density/icon migrations on brand-new installs
  assert.match(defaultsBlock, /displaySizingV1:\s*true/);
  assert.match(defaultsBlock, /displaySizingV2:\s*true/);
  assert.match(defaultsBlock, /displaySizingV3:\s*true/);
  assert.equal(resolveLinkHandling({}, 'ask'), 'ask');
  assert.equal(getChromeMetrics({ appIconSize: 'small' }).top, TOP_APP_BAR_SMALL);
});
