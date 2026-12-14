const fs = require('node:fs');
const path = require('node:path');
const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');

const pkg = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'),
);
const hubVersion = String(pkg.version || '').replace(/^v/i, '');


function syncPdfjsRuntime() {
  const src = path.join(
    __dirname,
    'node_modules',
    'pdfjs-dist',
    'legacy',
    'build',
  );
  const dest = path.join(__dirname, 'packaging', 'pdfjs-runtime');
  fs.mkdirSync(dest, { recursive: true });
  for (const file of ['pdf.mjs', 'pdf.worker.mjs']) {
    fs.copyFileSync(path.join(src, file), path.join(dest, file));
  }
}

// Prefer a local Electron zip when present (Mint office nets). In CI the
// directory is gitignored / empty — omit electronZipDir so packager downloads.
const electronZipDir = path.join(__dirname, '.electron-zips');
const useLocalElectronZip =
  fs.existsSync(electronZipDir) &&
  fs.readdirSync(electronZipDir).some((name) => name.endsWith('.zip'));

module.exports = {
  packagerConfig: {
    asar: true,
    executableName: 'asperadock',
    name: 'Aspera Hub',
    appBundleId: 'app.asperadock.desktop',
    // Stylized Aspera "A" only — not the full wordmark.
    icon: './assets/icon',
    // macOS Dock / About name (executable stays asperadock).
    extendInfo: {
      CFBundleDisplayName: 'Aspera Hub',
      LSApplicationCategoryType: 'public.app-category.business',
    },
    // Ad-hoc sign on darwin packaging (identity "-"). Notarization still TBD —
    // Gatekeeper "damaged" on download also needs Install Aspera Hub.command /
    // xattr -cr (see packaging/macos + docs/MACOS.md).
    osxSign: {
      identity: '-',
    },
    ...(useLocalElectronZip ? { electronZipDir: './.electron-zips' } : {}),
    extraResource: [
      './assets/icon.png',
      './assets/icon-16.png',
      './assets/icon-24.png',
      './assets/icon-32.png',
      './assets/icon-48.png',
      './assets/icon-64.png',
      './assets/icon-128.png',
      './assets/icon-256.png',
      './assets/icon-512.png',
      './packaging/asperadock-wrapper.sh',
      // Loaded at runtime by Aspera AI PDF text extract (not bundled into asar).
      './packaging/pdfjs-runtime',
    ],
  },
  hooks: {
    generateAssets: async () => {
      syncPdfjsRuntime();
    },
  },
  rebuildConfig: {},
  makers: [
    {
      // Linux fleet only — Deploy workflow pins --targets maker-deb.
      name: '@electron-forge/maker-deb',
      platforms: ['linux'],
      config: {
        options: {
          name: 'asperadock',
          productName: 'Aspera Hub',
          genericName: 'Aspera Hub',
          description:
            'Aspera Hub — free Linux company workspace for WhatsApp, Arattai, Google Workspace, and Zoho',
          categories: ['Office', 'Network'],
          section: 'utils',
          maintainer: 'Aspera Technologies <ramchandragada@users.noreply.github.com>',
          icon: './assets/icon.png',
          // Matches app.setName('asperadock') / --class=asperadock for Mint Cinnamon + XFCE panels.
          desktopTemplate: './packaging/asperadock.desktop.ejs',
          // Install safe /usr/bin wrapper (always passes --disable-gpu*).
          scripts: {
            postinst: './packaging/debian-scripts/postinst',
          },
          // XFCE often needs an AppIndicator / StatusNotifier host for the tray icon.
          recommends: [
            'libayatana-appindicator3-1',
            'libnotify4',
          ],
          productDescription:
            'Aspera Hub — free Linux company workspace for WhatsApp, Arattai, Google Workspace, and Zoho. Tuned for Linux Mint (Cinnamon & XFCE).',
        },
      },
    },
    {
      // Windows preview — never run from Linux Deploy. See docs/WINDOWS.md.
      name: '@electron-forge/maker-squirrel',
      platforms: ['win32'],
      config: {
        // NuGet / AUMID package id (no spaces). Toast header resolves via
        // Start Menu shortcut titled below — keep in sync with windowsAppId.js.
        name: 'asperadock',
        title: 'Aspera Hub',
        authors: 'Aspera',
        description:
          'Aspera Hub — company workspace for WhatsApp, Arattai, Google Workspace, and Zoho',
        exe: 'asperadock.exe',
        // Version in the filename so Downloads stay unambiguous.
        setupExe: `AsperaHubSetup-${hubVersion}.exe`,
        // Multi-size ICO (16…256) — single 256px ICO breaks Setup/shortcuts.
        setupIcon: './assets/icon.ico',
        // Branded Setup.exe progress window (replaces Electron default spinner).
        loadingGif: './assets/install-spinner.gif',
        // Control Panel → Programs and Features icon (fetched at install time).
        iconUrl: 'https://asperahub.com/assets/icon.ico',
        noMsi: true,
      },
    },
    {
      // macOS preview — never run from Linux Deploy. See docs/MACOS.md.
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    {
      name: '@electron-forge/plugin-vite',
      config: {
        build: [
          {
            entry: 'src/main.js',
            config: 'vite.main.config.mjs',
            target: 'main',
          },
          {
            entry: 'src/preload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/appMenuPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/chromeMenuPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/findBarPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/webSearchPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/notesPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/notifCenterPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/downloadShelfPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/aiResultPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/crmLookupPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/forwardPickerPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
          {
            entry: 'src/extensionsPreload.js',
            config: 'vite.preload.config.mjs',
            target: 'preload',
          },
        ],
        renderer: [
          {
            name: 'main_window',
            config: 'vite.renderer.config.mjs',
          },
        ],
      },
    },
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
      // Required OFF for A+: dock chrome is served via asperadock:// (see chromeProtocol.js).
      [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    }),
  ],
};
