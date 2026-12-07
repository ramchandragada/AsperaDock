/**
 * Pure packaging / update-artifact selection (no Electron — unit-testable).
 *
 * Linux fleet rule: win32 / darwin must never download a .deb/.rpm/.AppImage.
 * Linux installs keep preferring appimage → deb → rpm exactly as before.
 */

/**
 * @param {{
 *   isPackaged?: boolean,
 *   platform?: string,
 *   execPath?: string,
 *   env?: Record<string, string|undefined>,
 *   hasDpkg?: boolean,
 *   hasRpm?: boolean,
 * }} [opts]
 * @returns {'dev'|'appimage'|'deb'|'rpm'|'win'|'mac'|'unknown'}
 */
export function detectPackagingKind(opts = {}) {
  const platform = opts.platform ?? process.platform;
  const isPackaged = opts.isPackaged === true;
  const env = opts.env || {};
  const exec = String(opts.execPath || '');

  if (platform === 'win32') {
    return isPackaged ? 'win' : 'dev';
  }
  if (platform === 'darwin') {
    return isPackaged ? 'mac' : 'dev';
  }

  if (!isPackaged) return 'dev';
  if (env.APPIMAGE) return 'appimage';

  // deb/rpm installs live under /opt or /usr
  if (exec.startsWith('/opt/') || exec.startsWith('/usr/')) {
    if (opts.hasDpkg === true) return 'deb';
    if (opts.hasRpm === true) return 'rpm';
    // Prefer deb when both unknown (historical Linux behavior).
    if (opts.hasDpkg === false && opts.hasRpm === true) return 'rpm';
    return 'deb';
  }
  return 'unknown';
}

/**
 * Pick the manifest file entry for this install.
 * @param {object|null|undefined} manifest
 * @param {{ packagingKind?: string, platform?: string }} [opts]
 * @returns {{ kind: string, url: string, sha256?: string, size?: number }|null}
 */
export function pickUpdateArtifact(manifest, opts = {}) {
  const files = manifest?.files || {};
  const platform = opts.platform ?? process.platform;
  const kind =
    opts.packagingKind ||
    detectPackagingKind({
      platform,
      isPackaged:
        platform === 'win32' || platform === 'darwin' ? true : undefined,
    });

  // Hard isolation: Windows / macOS never fall through to Linux packages.
  if (platform === 'win32' || kind === 'win') {
    if (files.win) return { kind: 'win', ...files.win };
    return null;
  }
  if (platform === 'darwin' || kind === 'mac') {
    if (files.mac) return { kind: 'mac', ...files.mac };
    return null;
  }

  if (kind === 'appimage' && files.appimage) return { kind, ...files.appimage };
  if (kind === 'deb' && files.deb) return { kind, ...files.deb };
  if (kind === 'rpm' && files.rpm) return { kind, ...files.rpm };

  // dev / unknown on Linux → prefer appimage, then deb (unchanged).
  if (files.appimage) return { kind: 'appimage', ...files.appimage };
  if (files.deb) return { kind: 'deb', ...files.deb };
  if (files.rpm) return { kind: 'rpm', ...files.rpm };
  return null;
}
