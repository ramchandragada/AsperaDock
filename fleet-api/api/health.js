import { authorizeFleetRequest } from '../lib/auth.js';
import { zohoEnvReady } from '../lib/zohoLookup.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const auth = authorizeFleetRequest(req.headers || {}, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  const zohoReady = zohoEnvReady(process.env);
  res.statusCode = zohoReady ? 200 : 503;
  res.end(
    JSON.stringify({
      ok: zohoReady,
      mode: 'lookup-proxy',
      message: zohoReady
        ? 'Fleet lookup proxy ready. Zoho secrets stay on the server.'
        : 'Zoho CRM credentials are incomplete on the server.',
    }),
  );
}
