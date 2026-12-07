# Aspera Hub fleet API (Vercel)

**Architecture:** `Aspera Hub → this Vercel API → Zoho CRM`

Zoho Client ID / Secret / Refresh Token live **only** in Vercel env vars.  
Staff PCs never receive those secrets. Hub only gets Deal lookup answers.

## Why per-device tokens + admin UI

A single shared `FLEET_BEARER_TOKEN` cannot revoke one lost laptop without cutting the whole office.  
Better model:

1. **Enrollment token** (`FLEET_BEARER_TOKEN`) — shared office secret used only to register a PC.
2. **Device token** (`ahf_<id>_<secret>`) — unique per PC; Hub stores this after Connect.
3. **Admin console** (`/admin`) — lists PCs, last seen, revoke / restore.

Token hashes are stored in Vercel Blob under a secret pathname (SDK currently requires `access: "public"`). Plaintext device tokens are shown once (enroll/restore).

### Recommended next upgrades (not required to ship)

| Priority | Improvement | Why |
|----------|-------------|-----|
| High | Google Workspace / Microsoft SSO for `/admin` (Auth.js / Clerk) | Stronger than a shared admin password; audit who revoked |
| High | Neon/Postgres device table | Safer concurrent enroll than a single JSON blob |
| Medium | Kill shared-token lookups after grace period | Force every PC onto a device token |
| Medium | Audit log (who revoked what, when) | Compliance / support |
| Low | Per-user fleet tokens tied to AD/email | Extra identity binding |

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/devices/register` | Enroll PC (shared token) → `{ deviceToken, device }` |
| `POST` | `/api/zoho-deals/lookup` | Search Deals (`{ "q": "keyword" }`) |
| `GET` | `/api/health` | Auth + Zoho env ready |
| `GET` | `/admin` | Device console (password login) |
| `POST` | `/api/admin/login` | Admin session cookie |
| `GET` | `/api/admin/devices` | List devices (admin session) |
| `POST` | `/api/admin/devices/:id/revoke` | Immediate revoke |
| `POST` | `/api/admin/devices/:id/restore` | New device token (shown once) |
| `GET` | `/api/zoho-credentials` | **Disabled** by default (`410`) |

Auth for Hub routes: `Authorization: Bearer <enrollment-or-device-token>`

## Deploy

1. Vercel project root = `fleet-api` (already: **aspera-hub-fleet**).
2. Env vars (see `.env.example`):
   - `FLEET_BEARER_TOKEN` — office enrollment token
   - `FLEET_ADMIN_PASSWORD` — `/admin` login
   - `FLEET_ADMIN_SESSION_SECRET` — long random (cookie HMAC)
   - `BLOB_READ_WRITE_TOKEN` — auto when Blob store is connected
   - Zoho CRM vars + `ZOHO_CRM_DC=in`
3. Open `https://<project>.vercel.app/admin` after deploy.

## Hub setup (each office PC)

1. Settings → Integrations  
2. Fleet API URL = Vercel URL  
3. Fleet token = **shared enrollment token** (first connect)  
4. **Connect company fleet** — Hub registers the PC and replaces the token with a **device token**  
5. Right-click → Lookup in Zoho CRM  

## Lost laptop

1. Open `/admin` → find the PC → **Revoke** (immediate).  
2. That PC can no longer look up Deals. Other PCs keep working.  
3. Optional: rotate `FLEET_BEARER_TOKEN` so the stolen machine cannot re-enroll.  
4. Zoho master keys were never on the laptop.

## Security

- Unauthenticated Hub calls → `401`
- Revoked device token → `401`
- Admin cookie: HttpOnly + Secure + SameSite=Strict, 12h TTL
- Login rate-limited (best-effort per instance)
- Incomplete Zoho env → `503` on health / failed lookups
- Do not enable `FLEET_ALLOW_CREDENTIAL_EXPORT` for normal fleets
