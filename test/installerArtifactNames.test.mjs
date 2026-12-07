import test from 'node:test';
import assert from 'node:assert/strict';
import {
  linuxDebFileName,
  windowsSetupFileName,
  macosDmgFileName,
  macosZipFileName,
  WINDOWS_SETUP_NAME_RE,
  MACOS_DMG_NAME_RE,
  MACOS_ZIP_NAME_RE,
} from '../src/installerArtifactNames.js';

test('installer filenames always include the version', () => {
  assert.equal(linuxDebFileName('0.5.98'), 'asperadock_0.5.98_amd64.deb');
  assert.equal(windowsSetupFileName('0.5.98'), 'AsperaHubSetup-0.5.98.exe');
  assert.equal(macosDmgFileName('v0.5.98'), 'AsperaHub-macOS-0.5.98.dmg');
  assert.equal(macosZipFileName('0.5.98'), 'AsperaHub-macOS-0.5.98.zip');
});

test('name matchers accept versioned and legacy unversioned', () => {
  assert.ok(WINDOWS_SETUP_NAME_RE.test('AsperaHubSetup-0.5.98.exe'));
  assert.ok(WINDOWS_SETUP_NAME_RE.test('AsperaHubSetup.exe'));
  assert.ok(MACOS_DMG_NAME_RE.test('AsperaHub-macOS-0.5.98.dmg'));
  assert.ok(MACOS_DMG_NAME_RE.test('AsperaHub-macOS.dmg'));
  assert.ok(MACOS_ZIP_NAME_RE.test('AsperaHub-macOS-0.5.98.zip'));
  assert.equal(WINDOWS_SETUP_NAME_RE.test('other.exe'), false);
});
