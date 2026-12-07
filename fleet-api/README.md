# Aspera Hub fleet API (Vercel)

**Architecture:** `Aspera Hub → this Vercel API → Zoho CRM`

Zoho Client ID / Secret / Refresh Token live **only** in Vercel env vars.  
Staff PCs never receive those secrets. Hub only gets Deal lookup answers.

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/zoho-deals/lookup` | Search Deals (`{ "q": "keyword" }`) → `{ ok, deals }` |
| `GET` | `/api/health` | Fleet token check + Zoho env ready |
| `GET` | `/api/zoho-credentials` | **Disabled** by default (`410`). Emergency only if `FLEET_ALLOW_CREDENTIAL_EXPORT=1` |

Auth on all routes: `Authorization: Bearer <FLEET_BEARER_TOKEN>`

## Deploy

1. Create a Vercel project with **Root Directory** = `fleet-api`.
2. Set Production env (see `.env.example`):
   - `FLEET_BEARER_TOKEN` — long random string (office / per-PC token)
   - `ZOHO_CRM_CLIENT_ID`
   - `ZOHO_CRM_CLIENT_SECRET`
   - `ZOHO_CRM_REFRESH_TOKEN`
   - `ZOHO_CRM_DC` — usually `in` (India)
3. Deploy. Note the URL, e.g. `https://aspera-hub-fleet.vercel.app`.

## Hub setup (each office PC)

1. **Settings → Integrations**
2. Fleet API URL = Vercel URL  
3. Fleet token = `FLEET_BEARER_TOKEN`
4. **Connect company fleet**
5. Right-click a name → Lookup in Zoho CRM (Hub calls Vercel, not Zoho)

## Lost laptop

1. Rotate or revoke `FLEET_BEARER_TOKEN` in Vercel (or turn off the deployment).  
2. That PC can no longer look up Deals.  
3. Zoho master keys were never on the laptop.

## Security

- Unauthenticated → `401`
- Incomplete Zoho env → `503` on health / failed lookups
- Prefer one token per PC later; shared office token is OK to start (rotate if leaked)
- Do not enable `FLEET_ALLOW_CREDENTIAL_EXPORT` for normal fleets
