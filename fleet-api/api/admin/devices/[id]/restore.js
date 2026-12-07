import { authorizeAdminRequest } from '../../../../lib/adminAuth.js';
import { restoreDevice } from '../../../../lib/deviceStore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const auth = authorizeAdminRequest(req, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  const id = String(req.query?.id || '').trim();
  const result = await restoreDevice(id, process.env);
  if (!result.ok) {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: result.error || 'Not found' }));
    return;
  }
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      device: result.device,
      deviceToken: result.deviceToken,
      message:
        'New device token issued once. Paste it into Hub on that PC (Settings → Fleet token), then Connect.',
    }),
  );
}
