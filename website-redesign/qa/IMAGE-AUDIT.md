# Image & asset audit — localhost `http://127.0.0.1:8765/`

**When:** 13 Dec 2026, Asia/Calcutta evening session  
**Scope:** Staging redesign only (`website-redesign/`)

## HTTP asset check

All referenced fonts, brand icons, hero illustration, favicon, app icon, and OG image returned **HTTP 200** with non-empty bodies (24 unique asset URLs).

## Browser render check (headless Chrome)

- **34** `<img>` elements on the loaded page (including Hub dock duplicates across compact roots)
- **0** broken images (`complete && naturalWidth === 0`)
- **0** network failures for `/assets/*`

Sample natural sizes: `icon.png` 512×512, brand SVGs ~150×150, `arattai.png` / Zoho PNGs 128×128, `favicon-64.png` 64×64, mountains SVG scales correctly.

Unused on-disk assets (not linked in this page): `assets/images/logo.png`, `mark.png`, `wordmark.png`, `icon.ico` — left in place for future brand work; not required for display.

## Demo-data smoke (same pass)

- Staging banner present
- Version label `v9.9.9-demo`
- Dock: Sales WA / Support WA / Demo Chat / Work Mail / …
- Customer: **Lumen Fieldworks** (no Northstar / Airtel / Idea / MG Road / real GitHub repo strings in body text)
- Catch-up: 10 languages; English sample about Lumen Fieldworks
