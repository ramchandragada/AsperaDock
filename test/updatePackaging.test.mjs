import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectPackagingKind,
  pickUpdateArtifact,
} from '../src/updatePackaging.js';

const files = {
  deb: { url: 'https://example/a.deb', sha256: 'd'.repeat(64), size: 10 },
  win: { url: 'https://example/AsperaHubSetup.exe', sha256: 'w'.repeat(64), size: 20 },
  appimage: { url: 'https://example/a.AppImage', sha256: 'a'.repeat(64), size: 30 },
};

test('linux packaged under /usr is deb when dpkg present', () => {
  assert.equal(
    detectPackagingKind({
      isPackaged: true,
      platform: 'linux',
      execPath: '/usr/lib/asperadock/asperadock',
      hasDpkg: true,
      hasRpm: false,
    }),
    'deb',
  );
});

test('windows packaged is win', () => {
  assert.equal(
    detectPackagingKind({
      isPackaged: true,
      platform: 'win32',
      execPath: 'C:\\Users\\x\\AppData\\Local\\asperadock\\asperadock.exe',
    }),
    'win',
  );
});

test('windows never falls back to linux packages', () => {
  assert.equal(
    pickUpdateArtifact(
      { files: { deb: files.deb, appimage: files.appimage } },
      { platform: 'win32', packagingKind: 'win' },
    ),
    null,
  );
  const picked = pickUpdateArtifact(
    { files },
    { platform: 'win32', packagingKind: 'win' },
  );
  assert.equal(picked.kind, 'win');
  assert.equal(picked.url, files.win.url);
});

test('linux deb pick unchanged when win also present', () => {
  const picked = pickUpdateArtifact(
    { files },
    { platform: 'linux', packagingKind: 'deb' },
  );
  assert.equal(picked.kind, 'deb');
  assert.equal(picked.url, files.deb.url);
});

test('linux unknown still prefers appimage then deb', () => {
  const picked = pickUpdateArtifact(
    { files },
    { platform: 'linux', packagingKind: 'unknown' },
  );
  assert.equal(picked.kind, 'appimage');
});
