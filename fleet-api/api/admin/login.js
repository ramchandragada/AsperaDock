import {
  adminAuthConfigured,
  buildAdminSessionCookie,
  checkLoginRateLimit,
  clearLoginFailures,
  clientIp,
  createAdminSessionToken,
  recordLoginFailure,
  verifyAdminPassword,
} from '../../lib/adminAuth.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  if (!adminAuthConfigured(process.env)) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        error:
          'Admin login is not configured. Set FLEET_ADMIN_PASSWORD and FLEET_ADMIN_SESSION_SECRET on Vercel.',
      }),
    );
    return;
  }

  const ip = clientIp(req);
  const limited = checkLoginRateLimit(ip);
  if (!limited.ok) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: limited.error }));
    return;
  }

  const body = await readJsonBody(req);
  const password = String(body.password || '');
  // Constant-ish delay to blunt timing/bruteforce
  await new Promise((r) => setTimeout(r, 200 + Math.floor(Math.random() * 200)));

  if (!verifyAdminPassword(password, process.env)) {
    recordLoginFailure(ip);
    res.statusCode = 401;
    res.end(JSON.stringify({ error: 'Invalid password' }));
    return;
  }

  clearLoginFailures(ip);
  const token = createAdminSessionToken(process.env);
  res.setHeader('Set-Cookie', buildAdminSessionCookie(token, { secure: true }));
  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true }));
}
