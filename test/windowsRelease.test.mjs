import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeWindowsIntoLatestManifest,
  isWindowsSetupArtifact,
} from '../src/windowsRelease.js';

test('mergeWindowsIntoLatestManifest preserves files.deb', () => {
  const existing = {
    version: '0.5.92',
    notes: 'linux',
    files: {
      deb: {
        url: 'https://github.com/x/y/releases/download/v0.5.92/asperadock_0.5.92_amd64.deb',
        sha256: 'a'.repeat(64),
        size: 100,
      },
    },
  };
  const merged = mergeWindowsIntoLatestManifest(existing, {
    url: 'https://github.com/x/y/releases/download/v0.5.92/AsperaHubSetup.exe',
    sha256: 'b'.repeat(64),
    size: 200,
  });
  assert.equal(merged.files.deb.url, existing.files.deb.url);
  assert.equal(merged.files.deb.sha256, existing.files.deb.sha256);
  assert.equal(merged.files.win.size, 200);
  assert.match(merged.files.win.url, /AsperaHubSetup\.exe$/);
});

test('merge refuses when files.deb missing', () => {
  assert.throws(
    () =>
      mergeWindowsIntoLatestManifest(
        { version: '1.0.0', files: {} },
        {
          url: 'https://example/AsperaHubSetup.exe',
          sha256: 'c'.repeat(64),
          size: 1,
        },
      ),
    /files\.deb/,
  );
});

test('isWindowsSetupArtifact recognizes Setup.exe', () => {
  assert.equal(isWindowsSetupArtifact('out/AsperaHubSetup.exe'), true);
  assert.equal(isWindowsSetupArtifact('asperadock_0.5.92_amd64.deb'), false);
});
