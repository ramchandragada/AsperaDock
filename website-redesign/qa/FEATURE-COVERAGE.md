# Feature coverage — staging redesign vs product / existing site

Source of truth: application (`src/`), `website/index.html`, `website/site-config.js`, prompt inventory.  
Reference demo HTML / Rebuild Spec PDF / original app screenshots were **not present** in this workspace; coverage uses live site copy, app code, and the written brief. One prior “Inside Aspera Hub” accordion screenshot was available.

## Represented on staging site

| Area | Coverage |
| --- | --- |
| Multiple WhatsApp / mail / Zoho profiles | Demo dock + workspace builder + apps catalog |
| Horizontal navy dock + toolbar | Interactive Hub shell |
| Left dock | Labeled **proposed preview only** |
| Pinned chats (Arattai / Safe Mode limits) | Pins strip + FAQ + security |
| Aspera AI open from logo | Panel + section |
| Summarize / Polish (5 intents) / Suggest reply | Demo panels |
| EN · HI · MR polish outputs | Panel with correct script rendering |
| Catch me up (10 languages) | AI section selector |
| Provider failover order | Gemini→…→Anthropic interactive rail |
| Zoho CRM glance fields | Deal, Stage, dates, State, Operation Owner, Sub Staff, Process Manager, Premises, Account — **no Amount/Probability** |
| Web search, back/forward, copy URL, Connect, zoom | Toolbar actions |
| Notes, notifications, downloads shelf | Panels |
| Warm apps 5–7, max 10, ~45 min idle, Low Memory | Memory demo + FAQ |
| 8 catalog apps | Apps section + builder |
| 12 Settings panels | Settings explorer |
| Shortcuts (verified defaults) | Shortcuts explorer |
| Security / Safe Mode / sessions / fleet / updates | Trust explorer + FAQ |
| 23-row comparison | Compare table + filters |
| Audience (individuals / sales / office / IT) | Who section |
| Open-source / MIT mission | Mission block |
| Build from source (`npm ci`, `make:*`) | Build section (commands verified in `package.json`) |
| Downloads Linux/Windows/macOS | Download center + `data/releases.js` |
| 25 FAQ questions | Searchable FAQ |
| Anchors `#top` `#features` `#apps` `#idea` `#crm-desk` `#who` `#security` `#shortcuts` `#compare` `#mission` `#source` `#install` `#faq` `#settings-map` + `#demo` `#ai` `#workspace` `#downloads` `#build`→`#source` | Present (`#build` aliased via `#source`; `#downloads` on install block) |

## Limitations / simulated behavior

- All demos are fictional — no WhatsApp/Gmail/Zoho/AI network calls.
- Download links point at GitHub Releases; staging does not auto-download.
- Live GitHub API refresh is best-effort; offline sample version works.
- Vertical dock is marketing preview only.
- Shortcut key capture only while Edit is active (does not steal browser chords globally).
- Performance Lighthouse scores were **not** measured in this environment (no Lighthouse CLI run); see PERFORMANCE.md.

## Cross-check vs product extract (0.5.116)

Confirmed aligned: 25 FAQ, 23 comparison rows, 12 Settings panels, AI failover order, five polish intents, CRM glance fields (no Amount/Probability), warm defaults 5/7, hibernate ~45m, dock max 10, Zoho DCs, release file patterns.

Synced after extract: Zoho apps warm-by-default copy, AI “up to two Indian languages”, Linux hardware-acceleration-off note, FAQ honest-limits list.

## Application notes (not fixed — website-only project)

- Premises Zoho API field name for some orgs may still need confirmation from live CRM metadata (office labels “Allocated” / MG Road).
- macOS / Windows remain preview-oriented relative to Linux `.deb` fleet line per existing docs.
- `Aspera-Hub.html` / Rebuild Spec PDF still not on disk (brief-only); closest materials remain `website/` + app shell.
