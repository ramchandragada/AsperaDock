import { authorizeAdminRequest } from '../../lib/adminAuth.js';
import { listDevices } from '../../lib/deviceStore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const auth = authorizeAdminRequest(req, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  try {
    const devices = await listDevices(process.env);
    const active = devices.filter((d) => d.status === 'active').length;
    const revoked = devices.length - active;
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        devices,
        summary: { total: devices.length, active, revoked },
      }),
    );
  } catch (error) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        ok: false,
        error: String(error?.message || error || 'Failed to list devices'),
      }),
    );
  }
}
