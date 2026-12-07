import { authorizeFleetRequest } from '../../lib/auth.js';
import { handleZohoDealsLookup } from '../../lib/zohoLookup.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  // Node Serverless sometimes needs manual read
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

  const auth = authorizeFleetRequest(req.headers || {}, process.env);
  if (!auth.ok) {
    res.statusCode = auth.status;
    res.end(JSON.stringify({ error: auth.error }));
    return;
  }

  const body = await readJsonBody(req);
  const result = await handleZohoDealsLookup(body, process.env);
  res.statusCode = result.ok ? 200 : result.error?.includes('Unauthorized') ? 401 : 200;
  // Always 200 with ok:false for search misses / Zoho errors so Hub can show message.
  res.end(JSON.stringify(result));
}
