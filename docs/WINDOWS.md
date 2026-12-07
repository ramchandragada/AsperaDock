# Windows Aspera Hub (preview) — isolation rules

Linux Mint / Debian office fleets are the **only** production line. Windows is a
preview that must never disturb `.deb` installs or `latest.json`’s `files.deb`.

## Architecture

| Concern | Linux (fleet) | Windows (preview) |
|---------|---------------|-------------------|
| CI build | `Deploy Aspera Hub` on `ubuntu-latest` | `Windows Aspera Hub` on `windows-latest` |
| Artifact | `asperadock_*_amd64.deb` | `AsperaHubSetup.exe` (+ Squirrel `RELEASES` / nupkg) |
| Publish | `scripts/publish-update.mjs` owns `latest.json` | `scripts/publish-windows.mjs` **merges** `files.win` only |
| Maker | `@electron-forge/maker-deb` (`platforms: ['linux']`) | `@electron-forge/maker-squirrel` (`platforms: ['win32']`) |
| Updater | downloads `files.deb` | downloads `files.win` only — **never** falls back to `.deb` |

## Hard bans

1. Do **not** add Windows targets to `.github/workflows/deploy.yml`.
2. Do **not** let `publish-update.mjs` upload `.exe` or rewrite Linux-only logic.
3. Do **not** publish Windows unless the same tag already has a `.deb` asset.
4. Do **not** apply Linux GPU / sandbox / Wayland flags on `win32`.
5. Do **not** ship a Windows-only version bump that skips a Linux `.deb` on master.

## Flow after merge to master

1. Deploy builds and publishes the `.deb` + `latest.json` (Linux as today).
2. `Windows Aspera Hub` runs via `workflow_run` when Deploy succeeds.
3. It builds Squirrel, then `publish-windows.mjs` downloads existing `latest.json`,
   adds `files.win`, re-uploads — **refusing** if `files.deb` is missing.

## Local (Windows machine)

```bash
npm ci
npm run make -- --targets @electron-forge/maker-squirrel
# After Linux release for this version exists:
npm run publish:windows
```

## Notifications (AppUserModelID)

Squirrel writes Start Menu shortcuts with AUMID
`com.squirrel.asperadock.asperadock`. The app must call
`app.setAppUserModelId` with that same string **before** `ready`, and the
shortcut title must be **Aspera Hub** (`forge` squirrel `title`). Otherwise
Windows toast headers show `com.squirrel.asperadock.asperad…`.

After upgrading, if the old toast header remains: reinstall once (or delete
the old Start Menu shortcut and re-run Setup) so shortcuts pick up the title.

## Support posture

- Primary CTA and docs remain Debian / Ubuntu / Mint.
- Windows is preview: no code signing yet; SmartScreen may warn.
- Report Windows bugs separately; never regress Mint/Cinnamon for Windows polish.
