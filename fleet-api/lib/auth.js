/**
 * Fleet Bearer auth.
 * - Device tokens (ahf_…): lookup + health
 * - Invite codes (ahf-inv_…): enroll only
 * - Shared FLEET_BEARER_TOKEN: enroll/lookup only when explicitly enabled
 */
import crypto from 'node:crypto';
import {
  parseDeviceToken,
  parseInviteCode,
  touchDevice,
  verifyDeviceToken,
} from './deviceStore.js';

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

function envFlag(env, key, defaultOn = false) {
  const raw = String(env[key] ?? '').trim().toLowerCase();
  if (!raw) return defaultOn;
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
}

export function sharedTokenLookupAllowed(env = process.env) {
  return envFlag(env, 'FLEET_SHARED_TOKEN_LOOKUP', false);
}

export function sharedTokenEnrollAllowed(env = process.env) {
  return envFlag(env, 'FLEET_ENROLL_WITH_SHARED_TOKEN', false);
}

/**
 * @param {{ authorization?: string, Authorization?: string }} headers
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} env
 * @param {{ touch?: boolean }} [opts]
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

  // Invite codes cannot call lookup/health
  if (parseInviteCode(provided)) {
    return {
      ok: false,
      status: 401,
      error:
        'Invite codes are one-time enrollment only. After Connect, Hub uses a device token.',
    };
  }

  // Shared office token — optional (off by default; prefer invites + device tokens)
  if (expected && timingSafeEqualString(provided, expected)) {
    if (!sharedTokenLookupAllowed(env)) {
      return {
        ok: false,
        status: 401,
        error:
          'Shared office token cannot look up Deals. Use a one-time invite to enroll this PC, then Connect again.',
      };
    }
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
        // Non-fatal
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
 * Enrollment: one-time invite (preferred) or shared token if enabled.
 */
export async function authorizeEnrollmentRequest(headers = {}, env = process.env) {
  const provided = extractBearerToken(
    headers.authorization || headers.Authorization,
  );
  if (!provided) {
    return {
      ok: false,
      status: 401,
      error: 'Paste a one-time invite code from IT (or ask them to Connect via AnyDesk).',
    };
  }

  if (parseInviteCode(provided)) {
    return { ok: true, mode: 'invite', inviteCode: provided };
  }

  if (parseDeviceToken(provided)) {
    return {
      ok: false,
      status: 401,
      error:
        'This looks like a device token. Ask IT for a fresh one-time invite to enroll.',
    };
  }

  const expected = String(env.FLEET_BEARER_TOKEN || '').trim();
  if (expected && timingSafeEqualString(provided, expected)) {
    if (!sharedTokenEnrollAllowed(env)) {
      return {
        ok: false,
        status: 401,
        error:
          'Shared office token enrollment is disabled. Ask IT for a one-time invite code.',
      };
    }
    return { ok: true, mode: 'shared' };
  }

  return {
    ok: false,
    status: 401,
    error: 'Invalid enrollment secret. Use a one-time invite from the fleet console.',
  };
}
