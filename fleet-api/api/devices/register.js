import { authorizeEnrollmentRequest } from '../../lib/auth.js';
import { clientIp } from '../../lib/adminAuth.js';
import { enrollDevice } from '../../lib/deviceStore.js';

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

  const auth = await authorizeEnrollmentRequest(req.headers || {}, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  const body = await readJsonBody(req);
  try {
    const enrolled = await enrollDevice(
      {
        machineId: body.machineId || body.deviceId || '',
        label: body.label || '',
        hostname: body.hostname || '',
        platform: body.platform || '',
        hubVersion: body.hubVersion || body.version || '',
        username: body.username || '',
        ip: clientIp(req),
      },
      process.env,
    );
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        device: enrolled.device,
        deviceToken: enrolled.deviceToken,
        rotated: enrolled.rotated,
        message: enrolled.rotated
          ? 'Device re-enrolled. Previous device token for this PC is invalid.'
          : 'Device enrolled. Store deviceToken on this PC; revoke from /admin if lost.',
      }),
    );
  } catch (error) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        ok: false,
        error: String(error?.message || error || 'Enrollment failed'),
      }),
    );
  }
}
