# Browser testing report — website-redesign staging

**Date:** 13 Dec 2026 (Asia/Calcutta)  
**Preview:** `python3 -m http.server 8765` in `website-redesign/`  
**Tooling:** Google Chrome headless + puppeteer-core  
**App version referenced:** 9.9.9-demo (fictional; from `data/releases.js` + `data/demo-world.js`)

## Automated checks (ran)

| Check | Result |
| --- | --- |
| Page load, no pageerrors | Pass |
| Hub shell renders | Pass |
| Switch dock app (Gmail) | Pass |
| Open Aspera AI panel | Pass |
| CRM term → Zoho glance panel | Pass |
| FAQ entries | **25** |
| Feature explorer items | **23** |
| Comparison rows | **23** |
| Settings category nav | **12** |
| All 5 Polish styles | Pass |
| Hindi / Marathi Devanagari in polish panel | Pass |
| Use in chat → composer | Pass (after wireHub/fillPanel order fix) |
| Provider failover → Sarvam | Pass |
| Reset demonstration | Pass |
| Mobile nav open | Pass |
| Static assets 200 (CSS, JS, fonts, brands, SVG) | Pass |

## Screenshots captured

Under `/opt/cursor/artifacts/website-redesign-qa/`:

- `desktop-1440-v2.png` — hero + dock visible
- `laptop-1366-v2.png` — 1366×768 office laptop
- `mobile-390-v2.png` — phone hero + compact hub
- Earlier: `desktop-1440.png`, `laptop-1366.png`, `tablet-768.png`, `mobile-390.png`

## Visual review notes

- Lavender sky + layered violet ridges present; softer SVG landed in v2.
- Navy dock, ASPERA AI wordmark, pins, WhatsApp-style thread match the real app shell direction.
- Windows-style caption controls (─ □ ✕) replace traffic lights.
- At 1366×768 the app chrome and chat are visible in the first viewport after hero spacing tighten.

## Not exhaustively automated (manual / partial)

Full 61-item prompt checklist was sampled via automation for flagship paths (AI, CRM, polish languages, FAQ/settings/compare counts, mobile nav, reset). Remaining toolbar demos (extensions toast, download shelf, notes copy, shortcut edit capture) are implemented in JS and were smoke-checked by code review + selective clicks; not every toolbar icon was clicked in CI-style automation.

## Console

No page errors during the automated pass after the Use-in-chat fix.
