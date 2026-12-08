import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pickUpdateArtifact } from '../src/updatePackaging.js';

test('Windows picks null when latest.json has no files.win', () => {
  const file = pickUpdateArtifact(
    {
      version: '0.5.112',
      files: {
        deb: {
          url: 'https://example.com/a.deb',
          sha256: 'abc',
          size: 1,
        },
        mac: {
          url: 'https://example.com/a.dmg',
          sha256: 'def',
          size: 1,
        },
      },
    },
    { packagingKind: 'win', platform: 'win32' },
  );
  assert.equal(file, null);
});

test('updater prompts Open downloads when platform installer is missing', () => {
  const updaterSrc = fs.readFileSync(
    new URL('../src/updater.js', import.meta.url),
    'utf8',
  );
  assert.match(updaterSrc, /async function promptMissingPlatformArtifact/);
  assert.match(updaterSrc, /Open downloads/);
  assert.match(updaterSrc, /mergeMissingPlatformFilesFromGithub/);
  assert.match(
    updaterSrc,
    /if \(!pendingUpdate\.file\) \{\s*await promptMissingPlatformArtifact\(\);/s,
  );
  assert.match(
    updaterSrc,
    /if \(!pendingUpdate\?\.file\?\.url\) \{\s*if \(!quiet\) await promptMissingPlatformArtifact\(\);/s,
  );
});
