# macOS Aspera Hub (preview) — isolation rules

Linux Mint / Debian office fleets are the **only** production line. macOS is a
preview that must never disturb `.deb` installs or `latest.json`’s `files.deb`.

## Architecture

| Concern | Linux (fleet) | macOS (preview) |
|---------|---------------|-----------------|
| CI build | `Deploy Aspera Hub` on `ubuntu-latest` | `macOS Aspera Hub` on `macos-latest` |
| Artifact | `asperadock_*_amd64.deb` | `AsperaHub-macOS.dmg` (+ `.zip` mirror) |
| Publish | `scripts/publish-update.mjs` owns `latest.json` | `scripts/publish-macos.mjs` **merges** `files.mac` only |
| Maker | `@electron-forge/maker-deb` | `@electron-forge/maker-zip` → finalize DMG |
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
3. It builds a zip, runs `macos-finalize-zip.mjs` (ad-hoc sign + Install.app + DMG),
   then `publish-macos.mjs` merges `files.mac` — **refusing** if `files.deb` is missing.
4. Concurrent Windows merges use the same concurrency group and preserve
   `files.mac` / `files.win` respectively.

## Install (preview) — Apple Silicon (M1–M4)

**Easy path (no Terminal):**

1. Download **AsperaHub-macOS.dmg**.
2. Double-click the disk image.
3. Double-click **Install Aspera Hub**.
4. Aspera Hub opens from Applications — eject the disk image when done.

That installer clears Gatekeeper quarantine and copies the app for you.

### “Aspera Hub is damaged and can’t be opened”

That message on Mac (especially M4 / Sequoia) is **Gatekeeper quarantine**, not
a corrupt download. Double-click **Install Aspera Hub** — do **not** move the
app to the Bin.

Ad-hoc codesign runs in CI (`osxSign` identity `-` + finalize script).
Developer ID notarization is not enabled yet (needs Apple certificate).

## Local (Mac)

```bash
npm ci
npm run make:macos
# After Linux release for this version exists:
npm run publish:macos
```

## Support posture

- Primary CTA and docs remain Debian / Ubuntu / Mint.
- macOS is preview: unsigned; install via double-click **Install Aspera Hub**.
- Current CI artifact is Apple Silicon (`macos-latest` arm64). Intel Macs are a follow-up.
- Never regress Mint/Cinnamon for macOS polish.
