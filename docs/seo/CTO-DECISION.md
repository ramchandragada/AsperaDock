# SEO overhaul — CTO decision

The Grokbot brief is directionally right (indexable landing pages + technical hygiene), but several “current site” claims were already fixed on master before this work (hardcoded download hrefs, `[share-2]`, Offline preview, three-platform README, screenshots, Electron scrub, requirements table). Blindly redoing those would burn time and risk regressions.

## Do now (this PR)

1. **Keyword map** with real SERP notes and **no invented volumes**.
2. **Landing pages** for Hub’s actual wedge (WhatsApp-first + Zoho/Arattai + Mint RAM), not a generic multi-WA clone of Borealis/waaaapp.
3. **Homepage title / meta / intro** tuned to that positioning; footer links into the new URLs.
4. **sitemap.xml** listing every page; **robots.txt** already points at it.
5. **Download** and **Privacy** pages for conversion + trust.
6. **Compare** hub + thin **alternative** pages (Ferdium / Rambox / Franz) that share one honest table.
7. Light **package.json description** + README star CTA.

## Defer (phase 2)

- **Base64 font extraction / SVG sprite / Lighthouse 90+ performance chase** on the 320 KB homepage. Fonts already exist as `assets/fonts/*.woff2`, but the live homepage still inlines base64. Untangling that without breaking the interactive demo is a separate performance PR.
- **Real demo video** and fresh screenshot set (needs product recording).
- **Package-manager listings** (winget, Homebrew, Flathub, etc.) — distribution, not website.
- **GitHub About / Search Console / Bing** — owner-only settings.

## Positioning we claim

> The WhatsApp-first work desk for people who also live in Zoho.

Audience: Indian sales/support desks with several WhatsApp lines next to Zoho; secondary freelancers with personal + work WhatsApp / mail. Honest limits stay visible (unsigned Win/Mac, Intel Mac unsupported, no cross-app Forward, curated catalog, BYOK AI).
