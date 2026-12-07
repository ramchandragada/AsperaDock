/**
 * Shared fleet Bearer auth (testable without Vercel).
 */
import crypto from 'node:crypto';

export function timingSafeEqualString(a, b) {
  const left = Buffer.from(String(a ?? ''), 'utf8');
  const right = Buffer.from(String(b ?? ''), 'utf8');
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

export function extractBearerToken(authorizationHeader) {
  const raw = String(authorizationHeader || '').trim();
  const match = /^Bearer\s+(.+)$/i.exec(raw);
  return match ? match[1].trim() : '';
}

/**
 * @param {{ authorization?: string, Authorization?: string }} headers
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} env
 * @returns {{ ok: true } | { ok: false, status: number, error: string }}
 */
export function authorizeFleetRequest(headers = {}, env = process.env) {
  const expected = String(env.FLEET_BEARER_TOKEN || '').trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: 'Fleet token is not configured on the server.',
    };
  }
  const provided = extractBearerToken(
    headers.authorization || headers.Authorization,
  );
  if (!provided || !timingSafeEqualString(provided, expected)) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }
  return { ok: true };
}
