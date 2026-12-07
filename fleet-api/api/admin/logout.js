import { buildClearAdminSessionCookie } from '../../lib/adminAuth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  res.setHeader('Set-Cookie', buildClearAdminSessionCookie({ secure: true }));
  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true }));
}
