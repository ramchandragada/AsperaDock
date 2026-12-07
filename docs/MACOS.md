# macOS Aspera Hub (preview) — isolation rules

Linux Mint / Debian office fleets are the **only** production line. macOS is a
preview that must never disturb `.deb` installs or `latest.json`’s `files.deb`.

## Architecture

| Concern | Linux (fleet) | macOS (preview) |
|---------|---------------|-----------------|
| CI build | `Deploy Aspera Hub` on `ubuntu-latest` | `macOS Aspera Hub` on `macos-latest` |
| Artifact | `asperadock_*_amd64.deb` | `AsperaHub-macOS.zip` (`.app` inside) |
| Publish | `scripts/publish-update.mjs` owns `latest.json` | `scripts/publish-macos.mjs` **merges** `files.mac` only |
| Maker | `@electron-forge/maker-deb` | `@electron-forge/maker-zip` (`platforms: ['darwin']`) |
| Updater | downloads `files.deb` | downloads `files.mac` only — **never** falls back to `.deb` |

## Hard bans

1. Do **not** add macOS targets to `.github/workflows/deploy.yml`.
2. Do **not** let `publish-update.mjs` upload `.zip` / `.dmg` or rewrite Linux-only logic.
3. Do **not** publish macOS unless the same tag already has a `.deb` asset.
4. Do **not** apply Linux GPU / sandbox / Wayland flags on `darwin`.
5. Do **not** ship a macOS-only version bump that skips a Linux `.deb` on master.

## Flow after merge to master

1. Deploy builds and publishes the `.deb` + `latest.json` (Linux as today).
2. `macOS Aspera Hub` runs via `workflow_run` when Deploy succeeds.
3. It builds a zip, then `publish-macos.mjs` downloads existing `latest.json`,
   adds `files.mac`, re-uploads — **refusing** if `files.deb` is missing.
4. Concurrent Windows merges use the same concurrency group and preserve
   `files.mac` / `files.win` respectively.

## Install (preview) — Apple Silicon (M1–M4)

1. Download `AsperaHub-macOS.zip` and unzip it.
2. Double-click **Install Aspera Hub.command** (clears quarantine + copies to
   Applications). Allow it under System Settings → Privacy & Security if asked.
3. Or in Terminal from the unzipped folder:

```bash
xattr -cr "Aspera Hub.app"
open "Aspera Hub.app"
```

### “Aspera Hub is damaged and can’t be opened”

That message on Mac (especially M4 / Sequoia) is **Gatekeeper quarantine**, not
a corrupt download. Unsigned preview builds are marked quarantined when fetched
from the browser/GitHub. Use **Install Aspera Hub.command** or `xattr -cr` as
above — do not move the app to the Bin.

Ad-hoc codesign runs in CI (`osxSign` identity `-` + `macos-finalize-zip.mjs`).
Developer ID notarization is not enabled yet.

## Local (Mac)

```bash
npm ci
npm run make -- --targets @electron-forge/maker-zip
# After Linux release for this version exists:
npm run publish:macos
```

## Support posture

- Primary CTA and docs remain Debian / Ubuntu / Mint.
- macOS is preview: unsigned; Gatekeeper will warn.
- Current CI artifact is Apple Silicon (`macos-latest` arm64). Intel Macs are a follow-up.
- Never regress Mint/Cinnamon for macOS polish.
