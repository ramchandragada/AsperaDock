import test from 'node:test';
import assert from 'node:assert/strict';
import {
  synthesizeManifestFromGithubRelease,
  githubTaggedManifestUrl,
} from '../src/updateFeedResolve.js';

test('synthesizeManifestFromGithubRelease builds manifest from release assets', () => {
  const manifest = synthesizeManifestFromGithubRelease({
    tag_name: 'v0.5.39',
    body: 'Fix extension login',
    published_at: '2026-08-12T00:00:00Z',
    assets: [
      {
        name: 'asperadock_0.5.39_amd64.deb',
        browser_download_url:
          'https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.39/asperadock_0.5.39_amd64.deb',
        size: 123456789,
      },
      {
        name: 'AsperaHubSetup.exe',
        browser_download_url:
          'https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.39/AsperaHubSetup.exe',
        size: 888,
      },
      {
        name: 'AsperaHub-macOS.zip',
        browser_download_url:
          'https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.39/AsperaHub-macOS.zip',
        size: 777,
      },
      {
        name: 'AsperaHub-macOS.dmg',
        browser_download_url:
          'https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.39/AsperaHub-macOS.dmg',
        size: 888001,
      },
    ],
  });
  assert.ok(manifest);
  assert.equal(manifest.version, '0.5.39');
  assert.equal(manifest.synthesized, true);
  assert.equal(manifest.files.deb.url, manifest.files.deb.url);
  assert.equal(manifest.files.deb.size, 123456789);
  assert.equal(manifest.files.deb.sha256, undefined);
  assert.equal(manifest.files.win.size, 888);
  assert.equal(manifest.files.mac.size, 888001);
  assert.match(manifest.files.mac.url, /\.dmg$/);
});

test('synthesizeManifestFromGithubRelease accepts versioned win/mac names', () => {
  const manifest = synthesizeManifestFromGithubRelease({
    tag_name: 'v0.5.98',
    assets: [
      {
        name: 'asperadock_0.5.98_amd64.deb',
        browser_download_url: 'https://example/asperadock_0.5.98_amd64.deb',
        size: 1,
      },
      {
        name: 'AsperaHubSetup-0.5.98.exe',
        browser_download_url: 'https://example/AsperaHubSetup-0.5.98.exe',
        size: 2,
      },
      {
        name: 'AsperaHub-macOS-0.5.98.dmg',
        browser_download_url: 'https://example/AsperaHub-macOS-0.5.98.dmg',
        size: 3,
      },
    ],
  });
  assert.equal(manifest.files.win.size, 2);
  assert.equal(manifest.files.mac.size, 3);
  assert.match(manifest.files.win.url, /AsperaHubSetup-0\.5\.98\.exe$/);
  assert.match(manifest.files.mac.url, /AsperaHub-macOS-0\.5\.98\.dmg$/);
});

test('synthesizeManifestFromGithubRelease returns null without install artifacts', () => {
  assert.equal(
    synthesizeManifestFromGithubRelease({ tag_name: 'v1.0.0', assets: [] }),
    null,
  );
});

test('githubTaggedManifestUrl encodes tag path', () => {
  assert.match(githubTaggedManifestUrl('0.5.39'), /\/download\/v0\.5\.39\/latest\.json$/);
});
