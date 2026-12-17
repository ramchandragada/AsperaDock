# Performance report — staging

## Targets (from brief)

- Lighthouse Performance / A11y / Best Practices / SEO: 95+
- LCP &lt; 2.5s, CLS &lt; 0.1, INP &lt; 200ms

## Measured in this environment

Lighthouse CLI was **not** executed here (not installed; Chrome headless used for functional QA only).

### Engineering choices aimed at the targets

- Self-hosted WOFF2 fonts (Manrope, Instrument Serif italic, IBM Plex Mono, Noto Sans Devanagari)
- Preload of primary display fonts
- Static HTML/CSS/JS — no framework bundle
- Deferred scripts
- SVG landscape (no hero video / WebGL)
- Lazy-friendly brand images (`loading="lazy"` on catalog)
- `prefers-reduced-motion` honored for reveals / badge pulse
- Staging `robots.txt` disallows indexing

### Honest status

Treat Lighthouse 95+ as **unverified** until run locally or in CI against `website-redesign/`. Functional load of the first viewport and interactive shell succeeded under headless Chrome at 1366×768 and 1440×900.
