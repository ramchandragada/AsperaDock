# Aspera Hub

**The WhatsApp-first work desk for people who also live in Zoho.**

Several WhatsApp, Arattai, Gmail and Zoho Mail accounts in one window. Free (MIT) for Linux, Windows, and macOS. No Hub account. **Macs are Apple Silicon only — Intel is not supported yet.**

[![Website](https://img.shields.io/badge/site-asperahub.com-5b3fd6)](https://asperahub.com)
[![Linux .deb](https://img.shields.io/badge/Download-Linux_.deb-111111)](https://github.com/ramchandragada/AsperaDock/releases/latest/download/asperadock_0.5.119_amd64.deb)
[![Windows .exe](https://img.shields.io/badge/Download-Windows_.exe-0078D4)](https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.116/AsperaHubSetup-0.5.116.exe)
[![macOS .dmg](https://img.shields.io/badge/Download-macOS_Apple_Silicon_.dmg-000000)](https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.116/AsperaHub-macOS-0.5.116.dmg)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e)](https://github.com/ramchandragada/AsperaDock/blob/master/LICENSE)

Website: [asperahub.com](https://asperahub.com) · Install steps: [asperahub.com/download](https://asperahub.com/download/) · Releases: [GitHub Releases](https://github.com/ramchandragada/AsperaDock/releases/latest)

If this replaces a row of browser profiles, [star the repo](https://github.com/ramchandragada/AsperaDock/stargazers).

![Aspera Hub workspace with several chat and mail apps in one window](docs/images/asperahub-desktop.png)

## Download

| Platform | Installer | Notes |
|----------|-----------|--------|
| **Linux** | [`asperadock_0.5.119_amd64.deb`](https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.119/asperadock_0.5.119_amd64.deb) | Mint, Ubuntu, Debian · amd64 |
| **Windows** | [`AsperaHubSetup-0.5.116.exe`](https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.116/AsperaHubSetup-0.5.116.exe) | Windows 10/11 x64. Not code-signed — SmartScreen may warn |
| **macOS** | [`AsperaHub-macOS-0.5.116.dmg`](https://github.com/ramchandragada/AsperaDock/releases/download/v0.5.116/AsperaHub-macOS-0.5.116.dmg) | **Apple Silicon only.** Intel Macs are not supported yet. Not notarized — Gatekeeper may need Open Anyway |

The Linux file above matches the current `v0.5.119` release. Windows and macOS files are the ones named in [`latest.json`](https://github.com/ramchandragada/AsperaDock/releases/latest/download/latest.json) and can lag a build until those installers are republished. Install steps, including SmartScreen and Gatekeeper: [asperahub.com/download](https://asperahub.com/download/).

Support is [GitHub Issues](https://github.com/ramchandragada/AsperaDock/issues). This repo does not publish a public support email (`package.json` has an author name and site, and no address). Do not invent one.

### System requirements

| | Minimum | Recommended (full-fledged) |
|--|---------|----------------------------|
| **Linux** | Debian/Ubuntu/Mint amd64, dual-core, 4–8 GB RAM + Low Memory Mode | Mint/Ubuntu, CPU &lt; ~4 years old, **16 GB+**, 5–7 warm apps |
| **Windows** | Windows 10/11 x64, dual-core, 4–8 GB + Low Memory Mode | Windows 11, recent 4+ core CPU, **16 GB+**, 5–7 warm apps |
| **macOS** | Apple Silicon, macOS 11+, 8 GB + Low Memory Mode | M1+ (recent Silicon), **16 GB+**, 5–7 warm apps |

On **8 GB and below**, Low Memory Mode keeps about **2–3 warm apps** comfortable. Full table: [asperahub.com/#requirements](https://asperahub.com/#requirements).

```bash
# Linux
sudo apt install ./asperadock_*_amd64.deb
```

## Why Hub

- **Many accounts, one window** — several WhatsApp / Arattai / Gmail / Zoho Mail profiles with isolated sessions  
- **Warm / cold RAM** — keep up to 7 apps instant; hibernate the rest (Low Memory Mode for ~8 GB PCs)  
- **Zoho CRM glance** — right-click a name in chat → deal stage / owners / premises without leaving Hub  
- **Aspera AI (optional BYOK)** — polish & summarize; **never auto-sends**; WhatsApp Safe Mode on by default  
- **Open source MIT** — no subscription, no Hub cloud account required

## Office fleets

Company enrollment (device tokens, revoke / invite) is optional and aimed at Mint desks that already use Hub. One person does not need a fleet server. Low Memory Mode is the 8 GB setting for those office PCs, not a separate product. Linux `.deb` installs keep the package name `asperadock` so profiles survive updates.  

## Features (summary)

| Feature | Behaviour |
|---------|-----------|
| App dock | **Top** or **Left**; up to ~10 catalog apps/profiles |
| Multi-login | Separate session partition per account |
| Warm apps | 5 by default, up to 7 stay fully loaded |
| Hibernation | Background apps unload after idle (configurable) |
| Unread | Icon badges + notification center + tray/taskbar |
| Focus / Mute / Free RAM | Toolbar + shortcuts |
| Zoho CRM lookup | From any dock app (chat/mail) |
| Aspera Notes | `Ctrl+Shift+N` local copy pad |
| Settings | 12 panels + Shortcuts (`Ctrl+,`) |
| Extensions | Chrome Web Store into guest apps |
| Platforms | Linux `.deb` · Windows Setup · macOS `.dmg` (Apple Silicon) |

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+1` … `Ctrl+9` | Jump to app by dock position |
| `Ctrl+Tab` | Next app |
| `Ctrl+/` | Quick search |
| `Ctrl+Shift+N` | Aspera Notes |
| `Ctrl+Shift+D` / `M` / `H` / `L` | Focus / Mute / Hibernate / Lock |
| `Ctrl+,` | Settings |
| `Ctrl+R` | Reload active app |

## Develop

```bash
npm install
npm start
```

Requires Node.js 18+ (22 recommended).

On some Linux setups the bundled `chrome-sandbox` helper needs root permissions. `npm start` passes `--no-sandbox` for easy local development. Packaged Linux builds also use Chromium flags tuned for Mint/Cinnamon/XFCE fleets (GPU off, reliable start on thin clients).

## Package

```bash
npm run make          # Linux .deb
npm run make:windows  # Windows (on Windows)
npm run make:macos    # macOS Apple Silicon (on macOS)
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for tests and release flow.

## License

[MIT](./LICENSE) — free to use, modify, and distribute. Keep the copyright and permission notices.
