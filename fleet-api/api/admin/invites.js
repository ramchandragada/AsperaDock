import { authorizeAdminRequest } from '../../lib/adminAuth.js';
import { createInvite, listInvites } from '../../lib/deviceStore.js';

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

  const auth = authorizeAdminRequest(req, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  if (req.method === 'GET') {
    try {
      const invites = await listInvites(process.env);
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, invites }));
    } catch (error) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          ok: false,
          error: String(error?.message || error || 'Failed to list invites'),
        }),
      );
    }
    return;
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    try {
      const created = await createInvite(
        {
          label: body.label || body.forUser || '',
          ttlMinutes: body.ttlMinutes ?? body.ttl ?? 60,
        },
        process.env,
      );
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          invite: created.invite,
          inviteCode: created.inviteCode,
          ttlMinutes: created.ttlMinutes,
          message:
            'Copy this invite once. Share URL + invite with the staff PC (or paste yourself on AnyDesk). It works one time only.',
        }),
      );
    } catch (error) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          ok: false,
          error: String(error?.message || error || 'Failed to create invite'),
        }),
      );
    }
    return;
  }

  res.statusCode = 405;
  res.setHeader('Allow', 'GET, POST');
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
