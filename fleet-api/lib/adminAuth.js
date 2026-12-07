/**
 * Admin session cookies for the fleet console.
 * Password from FLEET_ADMIN_PASSWORD; HMAC sessions via FLEET_ADMIN_SESSION_SECRET.
 */
import crypto from 'node:crypto';
import { timingSafeEqualString } from './auth.js';

const COOKIE_NAME = 'aspera_fleet_admin';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const LOGIN_FAIL_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 8;

/** @type {Map<string, { count: number, resetAt: number }>} */
const loginFails = new Map();

export function getAdminCookieName() {
  return COOKIE_NAME;
}

function sessionSecret(env = process.env) {
  return String(env.FLEET_ADMIN_SESSION_SECRET || '').trim();
}

function adminPassword(env = process.env) {
  return String(env.FLEET_ADMIN_PASSWORD || '').trim();
}

export function adminAuthConfigured(env = process.env) {
  return Boolean(adminPassword(env) && sessionSecret(env));
}

function b64url(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromB64url(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = String(str).replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(b64, 'base64');
}

function sign(payloadB64, env) {
  return b64url(
    crypto
      .createHmac('sha256', sessionSecret(env))
      .update(payloadB64)
      .digest(),
  );
}

export function createAdminSessionToken(env = process.env) {
  const secret = sessionSecret(env);
  if (!secret) throw new Error('FLEET_ADMIN_SESSION_SECRET is not set');
  const payload = {
    v: 1,
    role: 'fleet-admin',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = b64url(JSON.stringify(payload));
  return `${payloadB64}.${sign(payloadB64, env)}`;
}

export function verifyAdminSessionToken(token, env = process.env) {
  const raw = String(token || '').trim();
  const parts = raw.split('.');
  if (parts.length !== 2) return { ok: false };
  if (!sessionSecret(env)) return { ok: false };
  const [payloadB64, sig] = parts;
  const expected = sign(payloadB64, env);
  if (!timingSafeEqualString(sig, expected)) return { ok: false };
  try {
    const payload = JSON.parse(fromB64url(payloadB64).toString('utf8'));
    if (!payload || payload.role !== 'fleet-admin') return { ok: false };
    if (!payload.exp || Number(payload.exp) < Date.now()) return { ok: false };
    return { ok: true, payload };
  } catch {
    return { ok: false };
  }
}

export function parseCookies(cookieHeader) {
  const out = {};
  for (const part of String(cookieHeader || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}

export function readAdminSession(req, env = process.env) {
  const cookies = parseCookies(req?.headers?.cookie || req?.headers?.Cookie);
  return verifyAdminSessionToken(cookies[COOKIE_NAME], env);
}

export function buildAdminSessionCookie(token, { secure = true } = {}) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearAdminSessionCookie({ secure = true } = {}) {
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clientIp(req) {
  const xf = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  if (xf) return xf;
  return String(req?.headers?.['x-real-ip'] || req?.socket?.remoteAddress || '').trim();
}

export function checkLoginRateLimit(ip) {
  const key = ip || 'unknown';
  const now = Date.now();
  const row = loginFails.get(key);
  if (!row || row.resetAt < now) {
    loginFails.set(key, { count: 0, resetAt: now + LOGIN_FAIL_WINDOW_MS });
    return { ok: true };
  }
  if (row.count >= LOGIN_MAX_FAILS) {
    return {
      ok: false,
      error: 'Too many failed logins. Try again in a few minutes.',
    };
  }
  return { ok: true };
}

export function recordLoginFailure(ip) {
  const key = ip || 'unknown';
  const now = Date.now();
  const row = loginFails.get(key);
  if (!row || row.resetAt < now) {
    loginFails.set(key, { count: 1, resetAt: now + LOGIN_FAIL_WINDOW_MS });
    return;
  }
  row.count += 1;
}

export function clearLoginFailures(ip) {
  loginFails.delete(ip || 'unknown');
}

export function verifyAdminPassword(password, env = process.env) {
  const expected = adminPassword(env);
  if (!expected) return false;
  return timingSafeEqualString(String(password || ''), expected);
}

export function authorizeAdminRequest(req, env = process.env) {
  if (!adminAuthConfigured(env)) {
    return {
      ok: false,
      status: 503,
      error: 'Admin login is not configured (set FLEET_ADMIN_PASSWORD + FLEET_ADMIN_SESSION_SECRET).',
    };
  }
  const session = readAdminSession(req, env);
  if (!session.ok) {
    return { ok: false, status: 401, error: 'Admin login required' };
  }
  return { ok: true };
}
