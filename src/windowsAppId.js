/**
 * Squirrel.Windows Start Menu shortcuts use this AppUserModelID:
 *   com.squirrel.<NuGetPackageId>.<ExeNameWithoutDotExe>
 *
 * The running process must call app.setAppUserModelId with the same string
 * before ready, or Windows toast headers show the raw AUMID
 * (e.g. "com.squirrel.asperadock.asperad…") instead of "Aspera Hub".
 *
 * Keep packageName / exeName aligned with forge maker-squirrel `name` + `exe`.
 */

/**
 * @param {{ packageName?: string, exeName?: string }} [opts]
 * @returns {string}
 */
export function windowsSquirrelAppUserModelId(opts = {}) {
  const pkg = String(opts.packageName || 'asperadock')
    .replace(/\s+/g, '')
    .replace(/-/g, '_');
  const exe = String(opts.exeName || 'asperadock')
    .replace(/\.exe$/i, '')
    .replace(/\s+/g, '');
  return `com.squirrel.${pkg}.${exe}`;
}
