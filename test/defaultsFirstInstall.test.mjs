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

test('first-install DEFAULTS: system theme, ultra compact, small icons, ask links', () => {
  assert.match(defaultsBlock, /theme:\s*'system'/);
  assert.match(defaultsBlock, /density:\s*'compact'/);
  assert.match(defaultsBlock, /appIconSize:\s*'small'/);
  assert.match(defaultsBlock, /hideAppLabels:\s*false/);
  assert.match(defaultsBlock, /wrapAppTabs:\s*false/);
  assert.match(defaultsBlock, /showPinBar:\s*false/);
  assert.match(defaultsBlock, /showActiveInTitle:\s*false/);
  assert.match(defaultsBlock, /autoHideMenuBar:\s*true/);
  assert.match(defaultsBlock, /focusClearsBadges:\s*false/);
  assert.match(defaultsBlock, /linkHandling:\s*'ask'/);
  // Updates keep a saved choice, and an older file that never stored these
  // keys keeps the previous effective defaults.
  assert.match(storeSrc, /if \(!hadWrapAppTabs\) cache\.wrapAppTabs = true/);
  assert.match(storeSrc, /if \(!hadTheme\) cache\.theme = 'light'/);
  // Skip legacy density/icon migrations on brand-new installs
  assert.match(defaultsBlock, /displaySizingV1:\s*true/);
  assert.match(defaultsBlock, /displaySizingV2:\s*true/);
  assert.match(defaultsBlock, /displaySizingV3:\s*true/);
  assert.equal(resolveLinkHandling({}, 'ask'), 'ask');
  assert.equal(getChromeMetrics({ appIconSize: 'small' }).top, TOP_APP_BAR_SMALL);
});
