/**
 * Safe merge of macOS install metadata into latest.json.
 * Never strips files.deb (or files.win) — Linux fleet stays authoritative.
 */

import {
  MACOS_ARTIFACT_NAME_RE,
  MACOS_DMG_NAME_RE,
  MACOS_ZIP_NAME_RE,
} from './installerArtifactNames.js';

/**
 * @param {object|null|undefined} existingManifest
 * @param {{ url: string, sha256: string, size: number }} macMeta
 * @param {{ version?: string, notes?: string, pub_date?: string }} [opts]
 * @returns {object}
 */
export function mergeMacosIntoLatestManifest(existingManifest, macMeta, opts = {}) {
  if (!existingManifest || typeof existingManifest !== 'object') {
    throw new Error('Refuse macOS publish: existing latest.json missing');
  }
  const files = { ...(existingManifest.files || {}) };
  if (!files.deb || !files.deb.url) {
    throw new Error(
      'Refuse macOS publish: latest.json has no files.deb (Linux fleet would break)',
    );
  }
  const url = String(macMeta?.url || '').trim();
  const sha256 = String(macMeta?.sha256 || '').trim().toLowerCase();
  const size = Number(macMeta?.size) || 0;
  if (!url || !sha256 || size <= 0) {
    throw new Error('Refuse macOS publish: mac meta needs url, sha256, size');
  }
  const base = decodeURIComponent(url.split(/[/?#]/).pop() || '');
  if (!MACOS_ARTIFACT_NAME_RE.test(base)) {
    throw new Error(
      'Refuse macOS publish: mac url must be AsperaHub-macOS-<version>.dmg (or .zip)',
    );
  }

  return {
    ...existingManifest,
    version: opts.version || existingManifest.version,
    notes: opts.notes != null ? opts.notes : existingManifest.notes,
    pub_date: opts.pub_date || existingManifest.pub_date || new Date().toISOString(),
    files: {
      ...files,
      mac: { url, sha256, size },
    },
  };
}

/** True when a path looks like the macOS dmg/zip we publish. */
export function isMacosZipArtifact(filePath) {
  const base = String(filePath || '').split(/[/\\]/).pop() || '';
  return MACOS_ARTIFACT_NAME_RE.test(base);
}

/** Prefer DMG for end users (double-click install). */
export function isMacosDmgArtifact(filePath) {
  const base = String(filePath || '').split(/[/\\]/).pop() || '';
  return MACOS_DMG_NAME_RE.test(base);
}

export function isMacosZipOnlyArtifact(filePath) {
  const base = String(filePath || '').split(/[/\\]/).pop() || '';
  return MACOS_ZIP_NAME_RE.test(base);
}
