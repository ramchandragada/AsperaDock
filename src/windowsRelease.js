/**
 * Safe merge of Windows installer metadata into latest.json.
 * Never strips files.deb — Linux fleet stays authoritative.
 */

import { WINDOWS_SETUP_NAME_RE } from './installerArtifactNames.js';

/**
 * @param {object|null|undefined} existingManifest
 * @param {{ url: string, sha256: string, size: number }} winMeta
 * @param {{ version?: string, notes?: string, pub_date?: string }} [opts]
 * @returns {object}
 */
export function mergeWindowsIntoLatestManifest(existingManifest, winMeta, opts = {}) {
  if (!existingManifest || typeof existingManifest !== 'object') {
    throw new Error('Refuse Windows publish: existing latest.json missing');
  }
  const files = { ...(existingManifest.files || {}) };
  if (!files.deb || !files.deb.url) {
    throw new Error(
      'Refuse Windows publish: latest.json has no files.deb (Linux fleet would break)',
    );
  }
  const url = String(winMeta?.url || '').trim();
  const sha256 = String(winMeta?.sha256 || '').trim().toLowerCase();
  const size = Number(winMeta?.size) || 0;
  if (!url || !sha256 || size <= 0) {
    throw new Error('Refuse Windows publish: win meta needs url, sha256, size');
  }
  const base = decodeURIComponent(url.split(/[/?#]/).pop() || '');
  if (!WINDOWS_SETUP_NAME_RE.test(base)) {
    throw new Error(
      'Refuse Windows publish: win url must be AsperaHubSetup-<version>.exe',
    );
  }

  return {
    ...existingManifest,
    version: opts.version || existingManifest.version,
    notes: opts.notes != null ? opts.notes : existingManifest.notes,
    pub_date: opts.pub_date || existingManifest.pub_date || new Date().toISOString(),
    files: {
      ...files,
      win: { url, sha256, size },
    },
  };
}

/** True when a path looks like the Windows Setup.exe we publish. */
export function isWindowsSetupArtifact(filePath) {
  const base = String(filePath || '').split(/[/\\]/).pop() || '';
  return WINDOWS_SETUP_NAME_RE.test(base);
}
