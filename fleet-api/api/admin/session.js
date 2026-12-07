import { adminAuthConfigured, authorizeAdminRequest } from '../../lib/adminAuth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  if (!adminAuthConfigured(process.env)) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        ok: false,
        configured: false,
        error: 'Admin login is not configured on the server.',
      }),
    );
    return;
  }

  const auth = authorizeAdminRequest(req, process.env);
  res.statusCode = auth.ok ? 200 : 401;
  res.end(
    JSON.stringify({
      ok: auth.ok,
      configured: true,
      error: auth.ok ? undefined : auth.error,
    }),
  );
}
