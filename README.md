# Aspera Hub

**The WhatsApp-first work desk for people who also live in Zoho.**  
Free forever (MIT) for **Linux**, **Windows**, and **macOS (Apple Silicon — not Intel)**.

[![Download Linux](https://img.shields.io/badge/Download-Linux_.deb-5033a2)](https://github.com/ramchandragada/AsperaDock/releases/latest)
[![Download Windows](https://img.shields.io/badge/Download-Windows_.exe-5033a2)](https://github.com/ramchandragada/AsperaDock/releases/latest)
[![Download macOS](https://img.shields.io/badge/Download-macOS_.dmg-5033a2)](https://github.com/ramchandragada/AsperaDock/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

🌐 **Website:** [asperahub.com](https://asperahub.com) · guides for [multiple WhatsApp](https://asperahub.com/multiple-whatsapp-accounts/), [Arattai](https://asperahub.com/arattai-desktop/), [compare](https://asperahub.com/compare/)  
📦 **Downloads:** [GitHub Releases](https://github.com/ramchandragada/AsperaDock/releases/latest) · [asperahub.com/download](https://asperahub.com/download/)  
💬 **Issues / community:** [github.com/ramchandragada/AsperaDock/issues](https://github.com/ramchandragada/AsperaDock/issues)

⭐ **Star the repo if Hub helps your desk** — it helps others find a free Zoho + WhatsApp alternative to paid aggregators.

![Aspera Hub workspace](docs/images/asperahub-desktop.png)

> Screenshot: replace/update `docs/images/asperahub-desktop.png` when you capture a fresh desk.

## Download

| Platform | Installer | Notes |
|----------|-----------|--------|
| **Linux** | [`asperadock_<ver>_amd64.deb`](https://github.com/ramchandragada/AsperaDock/releases/latest) | Primary office-fleet line (Mint / Ubuntu / Debian) |
| **Windows** | [`AsperaHubSetup-<ver>.exe`](https://github.com/ramchandragada/AsperaDock/releases/latest) | Windows 10/11 x64 (unsigned preview — SmartScreen may warn) |
| **macOS** | [`AsperaHub-macOS-<ver>.dmg`](https://github.com/ramchandragada/AsperaDock/releases/latest) | **Apple Silicon only** (not Intel Macs). Gatekeeper may require Open Anyway |

Checksums (SHA-256) ship in [`latest.json`](https://github.com/ramchandragada/AsperaDock/releases/latest/download/latest.json) and on [asperahub.com](https://asperahub.com/#install).

### System requirements

| | Minimum | Recommended (full-fledged) |
|--|---------|----------------------------|
| **Linux** | Debian/Ubuntu/Mint amd64, dual-core, 4–8 GB RAM + Low Memory Mode | Mint/Ubuntu, CPU &lt; ~4 years old, **16 GB+**, 5–10 warm apps |
| **Windows** | Windows 10/11 x64, dual-core, 4–8 GB + Low Memory Mode | Windows 11, recent 4+ core CPU, **16 GB+**, 5–10 warm apps |
| **macOS** | Apple Silicon, macOS 11+, 8 GB + Low Memory Mode | M1+ (recent Silicon), **16 GB+**, 5–10 warm apps |

On **8 GB and below**, Low Memory Mode keeps about **2–3 warm apps** comfortable. Full table: [asperahub.com/#requirements](https://asperahub.com/#requirements).

```bash
# Linux
sudo apt install ./asperadock_*_amd64.deb
```

## Why Hub

- **Many accounts, one window** — several WhatsApp / Arattai / Gmail / Zoho Mail profiles with isolated sessions  
- **Warm / cold RAM** — keep up to 10 apps instant; hibernate the rest (Low Memory Mode for ~8 GB PCs)  
- **Zoho CRM glance** — right-click a name in chat → deal stage / owners / premises without leaving Hub  
- **Aspera AI (optional BYOK)** — polish & summarize; **never auto-sends**; WhatsApp Safe Mode on by default  
- **Company fleet** — server-side secrets / device tokens for office desks  
- **Open source MIT** — no Hub subscription, no Hub cloud account required  

## Features (summary)

| Feature | Behaviour |
|---------|-----------|
| App dock | **Top**; 10 catalog apps/profiles by default, up to 20 in Settings |
| Multi-login | Separate session partition per account |
| Warm apps | 5 by default, up to 10 stay fully loaded |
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
