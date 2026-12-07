/**
 * Legacy credential-export endpoint helpers.
 * Disabled unless FLEET_ALLOW_CREDENTIAL_EXPORT=1 (emergency admin only).
 * Preferred path: POST /api/zoho-deals/lookup (secrets never leave the server).
 */
import { authorizeFleetRequest, extractBearerToken, timingSafeEqualString } from './auth.js';

export { extractBearerToken, timingSafeEqualString };

/**
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} env
 */
export function buildZohoCredentialsResponse(env = {}) {
  const expected = String(env.FLEET_BEARER_TOKEN || '').trim();
  if (!expected) {
    return { ok: false, status: 503, error: 'Fleet token is not configured on the server.' };
  }

  const clientId = String(env.ZOHO_CRM_CLIENT_ID || '').trim();
  const clientSecret = String(env.ZOHO_CRM_CLIENT_SECRET || '').trim();
  const refreshToken = String(env.ZOHO_CRM_REFRESH_TOKEN || '').trim();
  const dc = String(env.ZOHO_CRM_DC || 'in').trim() || 'in';

  if (!clientId || !clientSecret || !refreshToken) {
    return {
      ok: false,
      status: 503,
      error: 'Zoho CRM credentials are incomplete on the server.',
    };
  }

  return {
    ok: true,
    body: {
      clientId,
      clientSecret,
      refreshToken,
      dc,
    },
  };
}

/**
 * @param {{ authorization?: string }} headers
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} env
 */
export async function handleZohoCredentialsRequest(headers = {}, env = process.env) {
  const allowExport =
    String(env.FLEET_ALLOW_CREDENTIAL_EXPORT || '').trim() === '1';
  if (!allowExport) {
    return {
      status: 410,
      body: {
        error:
          'Credential export is disabled. Hub must use POST /api/zoho-deals/lookup so Zoho secrets stay on the server.',
        mode: 'lookup-proxy',
      },
    };
  }

  const auth = await authorizeFleetRequest(headers, env);
  if (!auth.ok) {
    return { status: auth.status, body: { error: auth.error } };
  }

  const built = buildZohoCredentialsResponse(env);
  if (!built.ok) {
    return { status: built.status, body: { error: built.error } };
  }
  return { status: 200, body: built.body };
}
