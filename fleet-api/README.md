# Aspera Hub fleet API (Vercel)

**Architecture:** `Aspera Hub → this Vercel API → Zoho CRM`

Zoho Client ID / Secret / Refresh Token live **only** in Vercel env vars.  
Staff PCs never receive those secrets. Hub only gets Deal lookup answers.

## Why per-device tokens + admin UI

A single shared `FLEET_BEARER_TOKEN` cannot revoke one lost laptop without cutting the whole office.  
Better model:

1. **Enrollment token** (`FLEET_BEARER_TOKEN`) — shared office secret used only to register a PC.
2. **Device token** (`ahf_<id>_<secret>`) — unique per PC; Hub stores this after Connect.
3. **Admin console** (alphanumeric UI path — see `lib/adminUiPath.js`, not `/admin`) — lists PCs, last seen, revoke / restore.

Token hashes are stored in **private** Vercel Blob under a secret pathname (`@vercel/blob` v2). Plaintext device tokens are shown once (enroll/restore).

### Recommended next upgrades (not required to ship)

| Priority | Improvement | Why |
|----------|-------------|-----|
| High | Google Workspace / Microsoft SSO for the fleet console (Auth.js / Clerk) | Stronger than a shared admin password; audit who revoked |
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
| `GET` | `/ahf7k2m9qx4p` | Device console (`public/ahf7k2m9qx4p.html`; slug in `lib/adminUiPath.js`) |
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
   - `FLEET_ADMIN_PASSWORD` — long **alphanumeric** password (letters + numbers, 16+)
   - `FLEET_ADMIN_SESSION_SECRET` — long random (cookie HMAC)
   - `BLOB_READ_WRITE_TOKEN` — auto when Blob store is connected
   - Zoho CRM vars + `ZOHO_CRM_DC=in`
3. Open `https://<project>.vercel.app/ahf7k2m9qx4p` after deploy (not `/admin`).

## Hub setup (each office PC) — safe for AnyDesk / WhatsApp

**Do not share `FLEET_BEARER_TOKEN` on WhatsApp/email.** Anyone with it could enroll another PC.

1. IT opens the fleet console → **Create invite (60 min)** (optional staff label).  
2. Share only: Fleet URL + that **one-time invite** (`ahf-inv_…`), or paste it yourself on AnyDesk.  
3. On the PC: Settings → Integrations → Fleet URL + invite → **Connect company fleet**.  
4. Invite is burned. Hub stores a **device token** for that PC only.  
5. Right-click → Lookup in Zoho CRM.

Shared-token enroll/lookup stay **off** unless you set `FLEET_ENROLL_WITH_SHARED_TOKEN=1` / `FLEET_SHARED_TOKEN_LOOKUP=1`.

## Lost laptop

1. Open the fleet console → find the PC → **Revoke** (immediate).  
2. That PC can no longer look up Deals. Other PCs keep working.  
3. Rotate `FLEET_BEARER_TOKEN` if it was ever shared in chat.  
4. Zoho master keys were never on the laptop.

## Security

- Unauthenticated Hub calls → `401`
- Revoked device token → `401`
- Admin cookie: HttpOnly + Secure + SameSite=Strict, 12h TTL
- Login rate-limited (best-effort per instance)
- Incomplete Zoho env → `503` on health / failed lookups
- Do not enable `FLEET_ALLOW_CREDENTIAL_EXPORT` for normal fleets
