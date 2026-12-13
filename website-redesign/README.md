# Aspera Hub — Website redesign (staging)

Independent staging site. **Does not replace** production `website/` until explicitly approved.

## Preview locally

```bash
cd website-redesign
python3 -m http.server 8765
```

Open http://127.0.0.1:8765/

Or: `npx --yes serve -l 8765 .`

## Boundaries

- All work stays under `website-redesign/`
- Do not modify `src/`, root `package.json`, Electron, or live `website/` for this project
- `robots.txt` disallows indexing
- Demo uses fictional data only — no real API keys, CRM calls, or messages

## Structure

See `css/`, `js/`, `data/`, and `assets/`. Release version comes from `data/releases.js` (mirrors `website/site-config.js`).
