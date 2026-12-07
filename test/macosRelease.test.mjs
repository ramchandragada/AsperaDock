import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeMacosIntoLatestManifest,
  isMacosZipArtifact,
  isMacosDmgArtifact,
} from '../src/macosRelease.js';

test('mergeMacosIntoLatestManifest preserves files.deb and files.win', () => {
  const existing = {
    version: '0.5.93',
    notes: 'linux',
    files: {
      deb: {
        url: 'https://github.com/x/y/releases/download/v0.5.93/asperadock_0.5.93_amd64.deb',
        sha256: 'a'.repeat(64),
        size: 100,
      },
      win: {
        url: 'https://github.com/x/y/releases/download/v0.5.93/AsperaHubSetup.exe',
        sha256: 'b'.repeat(64),
        size: 200,
      },
    },
  };
  const merged = mergeMacosIntoLatestManifest(existing, {
    url: 'https://github.com/x/y/releases/download/v0.5.93/AsperaHub-macOS.dmg',
    sha256: 'c'.repeat(64),
    size: 300,
  });
  assert.equal(merged.files.deb.sha256, existing.files.deb.sha256);
  assert.equal(merged.files.win.sha256, existing.files.win.sha256);
  assert.equal(merged.files.mac.size, 300);
  assert.match(merged.files.mac.url, /AsperaHub-macOS\.dmg$/);
});

test('merge accepts legacy .zip mac urls', () => {
  const existing = {
    version: '0.5.93',
    files: {
      deb: {
        url: 'https://example/asperadock.deb',
        sha256: 'a'.repeat(64),
        size: 1,
      },
    },
  };
  const merged = mergeMacosIntoLatestManifest(existing, {
    url: 'https://example/AsperaHub-macOS.zip',
    sha256: 'c'.repeat(64),
    size: 2,
  });
  assert.match(merged.files.mac.url, /\.zip$/);
});

test('merge refuses when files.deb missing', () => {
  assert.throws(
    () =>
      mergeMacosIntoLatestManifest(
        { version: '1.0.0', files: { win: { url: 'x', sha256: 'y', size: 1 } } },
        {
          url: 'https://example/AsperaHub-macOS.dmg',
          sha256: 'c'.repeat(64),
          size: 1,
        },
      ),
    /files\.deb/,
  );
});

test('isMacosZipArtifact recognizes dmg and zip', () => {
  assert.equal(isMacosZipArtifact('out/AsperaHub-macOS.zip'), true);
  assert.equal(isMacosZipArtifact('out/AsperaHub-macOS.dmg'), true);
  assert.equal(isMacosDmgArtifact('out/AsperaHub-macOS.dmg'), true);
  assert.equal(isMacosDmgArtifact('out/AsperaHub-macOS.zip'), false);
  assert.equal(isMacosZipArtifact('AsperaHubSetup.exe'), false);
});
