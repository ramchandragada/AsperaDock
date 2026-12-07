import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeWindowsIntoLatestManifest,
  isWindowsSetupArtifact,
} from '../src/windowsRelease.js';

test('mergeWindowsIntoLatestManifest preserves files.deb', () => {
  const existing = {
    version: '0.5.98',
    notes: 'linux',
    files: {
      deb: {
        url: 'https://github.com/x/y/releases/download/v0.5.98/asperadock_0.5.98_amd64.deb',
        sha256: 'a'.repeat(64),
        size: 100,
      },
    },
  };
  const merged = mergeWindowsIntoLatestManifest(existing, {
    url: 'https://github.com/x/y/releases/download/v0.5.98/AsperaHubSetup-0.5.98.exe',
    sha256: 'b'.repeat(64),
    size: 200,
  });
  assert.equal(merged.files.deb.url, existing.files.deb.url);
  assert.equal(merged.files.deb.sha256, existing.files.deb.sha256);
  assert.equal(merged.files.win.size, 200);
  assert.match(merged.files.win.url, /AsperaHubSetup-0\.5\.98\.exe$/);
});

test('merge still accepts legacy unversioned Setup.exe urls', () => {
  const existing = {
    version: '0.5.92',
    files: {
      deb: {
        url: 'https://example/asperadock.deb',
        sha256: 'a'.repeat(64),
        size: 1,
      },
    },
  };
  const merged = mergeWindowsIntoLatestManifest(existing, {
    url: 'https://example/AsperaHubSetup.exe',
    sha256: 'b'.repeat(64),
    size: 2,
  });
  assert.match(merged.files.win.url, /AsperaHubSetup\.exe$/);
});

test('merge refuses when files.deb missing', () => {
  assert.throws(
    () =>
      mergeWindowsIntoLatestManifest(
        { version: '1.0.0', files: {} },
        {
          url: 'https://example/AsperaHubSetup-1.0.0.exe',
          sha256: 'c'.repeat(64),
          size: 1,
        },
      ),
    /files\.deb/,
  );
});

test('isWindowsSetupArtifact recognizes versioned Setup.exe', () => {
  assert.equal(isWindowsSetupArtifact('out/AsperaHubSetup-0.5.98.exe'), true);
  assert.equal(isWindowsSetupArtifact('out/AsperaHubSetup.exe'), true);
  assert.equal(isWindowsSetupArtifact('asperadock_0.5.98_amd64.deb'), false);
});
