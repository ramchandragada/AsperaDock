# asperahub.com

Production marketing site for Aspera Hub.

- Served from this `website/` folder (GitHub Pages workflow + Vercel).
- `index.html` keeps the interactive Hub demo. Guides live in their own folders (`multiple-whatsapp/`, `whatsapp-linux/`, `arattai/`, `zoho-mail/`, `zoho-crm/`, `gmail/`, `compare/`, `alternatives/`, `linux-mint/`, `download/`, `privacy/`) so GitHub Pages serves clean URLs.
- Shared inner-page styles: `assets/site.css`. Download buttons start as real GitHub file links; `assets/downloads.js` refreshes them from `latest.json`.
- No analytics provider is configured. A comment in each page marks where a tag would go.
- Security headers live in `vercel.json`.

Do not resurrect a parallel staging tree as the live site — edit here.

<!-- pages redeploy 20261214082534 -->

<!-- pages redeploy hide-trust 20261214094624 -->
