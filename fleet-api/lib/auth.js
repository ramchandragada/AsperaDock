/**
 * Shared fleet Bearer auth (testable without Vercel).
 * Accepts the office enrollment token or a per-device token (ahf_…).
 */
import crypto from 'node:crypto';
import { parseDeviceToken, verifyDeviceToken, touchDevice } from './deviceStore.js';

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

function requestIp(headers = {}) {
  const xf = String(headers['x-forwarded-for'] || headers['X-Forwarded-For'] || '')
    .split(',')[0]
    .trim();
  if (xf) return xf;
  return String(headers['x-real-ip'] || headers['X-Real-Ip'] || '').trim();
}

/**
 * @param {{ authorization?: string, Authorization?: string }} headers
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} env
 * @param {{ touch?: boolean }} [opts]
 * @returns {Promise<{ ok: true, mode: 'shared'|'device', deviceId?: string } | { ok: false, status: number, error: string }>}
 */
export async function authorizeFleetRequest(
  headers = {},
  env = process.env,
  { touch = false } = {},
) {
  const expected = String(env.FLEET_BEARER_TOKEN || '').trim();
  const provided = extractBearerToken(
    headers.authorization || headers.Authorization,
  );
  if (!provided) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }

  // Shared enrollment / legacy office token
  if (expected && timingSafeEqualString(provided, expected)) {
    return { ok: true, mode: 'shared' };
  }

  // Per-device token
  if (parseDeviceToken(provided)) {
    const verified = await verifyDeviceToken(provided, env);
    if (verified.revoked) {
      return {
        ok: false,
        status: 401,
        error: 'This PC’s fleet access was revoked. Ask IT to restore or re-enroll.',
      };
    }
    if (!verified.ok) {
      return { ok: false, status: 401, error: 'Unauthorized' };
    }
    if (touch) {
      try {
        await touchDevice(verified.device.id, { ip: requestIp(headers) }, env);
      } catch {
        // Non-fatal — lookup should still succeed
      }
    }
    return { ok: true, mode: 'device', deviceId: verified.device.id };
  }

  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: 'Fleet token is not configured on the server.',
    };
  }
  return { ok: false, status: 401, error: 'Unauthorized' };
}

/**
 * Enrollment endpoints require the shared office token (not a device token).
 */
export async function authorizeEnrollmentRequest(headers = {}, env = process.env) {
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
    return {
      ok: false,
      status: 401,
      error: 'Use the shared office fleet token to enroll this PC.',
    };
  }
  return { ok: true, mode: 'shared' };
}
