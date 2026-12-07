/**
 * Canonical download filenames for Hub installers.
 * Every platform artifact must include the package version in the name
 * so Downloads folders stay unambiguous across releases.
 */

/** @param {string} version */
function cleanVersion(version) {
  return String(version || '')
    .replace(/^v/i, '')
    .trim();
}

/** Linux .deb — already versioned by electron-forge maker-deb. */
export function linuxDebFileName(version) {
  const v = cleanVersion(version);
  if (!v) throw new Error('linuxDebFileName: version required');
  return `asperadock_${v}_amd64.deb`;
}

/** Windows Squirrel Setup.exe */
export function windowsSetupFileName(version) {
  const v = cleanVersion(version);
  if (!v) throw new Error('windowsSetupFileName: version required');
  return `AsperaHubSetup-${v}.exe`;
}

/** macOS disk image (preferred install path) */
export function macosDmgFileName(version) {
  const v = cleanVersion(version);
  if (!v) throw new Error('macosDmgFileName: version required');
  return `AsperaHub-macOS-${v}.dmg`;
}

/** macOS zip mirror (updater / legacy) */
export function macosZipFileName(version) {
  const v = cleanVersion(version);
  if (!v) throw new Error('macosZipFileName: version required');
  return `AsperaHub-macOS-${v}.zip`;
}

/** Match versioned or legacy unversioned Windows Setup names. */
export const WINDOWS_SETUP_NAME_RE = /^AsperaHubSetup(-[\d.]+)?\.exe$/i;

/** Match versioned or legacy macOS dmg/zip names. */
export const MACOS_ARTIFACT_NAME_RE = /^AsperaHub-macOS(-[\d.]+)?\.(dmg|zip)$/i;

export const MACOS_DMG_NAME_RE = /^AsperaHub-macOS(-[\d.]+)?\.dmg$/i;
export const MACOS_ZIP_NAME_RE = /^AsperaHub-macOS(-[\d.]+)?\.zip$/i;
