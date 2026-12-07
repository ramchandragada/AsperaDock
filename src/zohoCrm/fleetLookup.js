/**
 * Hub → Vercel fleet Deal lookup (no Zoho secrets on the PC).
 */

import { normalizeFleetApiUrl } from './fleetPull.js';

export function buildFleetLookupUrl(baseUrl) {
  const base = normalizeFleetApiUrl(baseUrl);
  if (!base) return '';
  if (/\/api\/zoho-deals\/lookup$/i.test(base)) return base;
  return `${base}/api/zoho-deals/lookup`;
}

export function buildFleetHealthUrl(baseUrl) {
  const base = normalizeFleetApiUrl(baseUrl);
  if (!base) return '';
  if (/\/api\/health$/i.test(base)) return base;
  return `${base}/api/health`;
}

export function buildFleetRegisterUrl(baseUrl) {
  const base = normalizeFleetApiUrl(baseUrl);
  if (!base) return '';
  if (/\/api\/devices\/register$/i.test(base)) return base;
  return `${base}/api/devices/register`;
}

/**
 * @param {unknown} body
 * @returns {{ ok: true, deals: object[], query: string } | { ok: false, error: string, deals?: object[], query?: string }}
 */
export function parseFleetLookupBody(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Fleet lookup returned an invalid response.', deals: [] };
  }
  if (body.error && body.ok === false) {
    return {
      ok: false,
      error: String(body.error),
      deals: Array.isArray(body.deals) ? body.deals : [],
      query: String(body.query || ''),
    };
  }
  if (body.ok === false) {
    return {
      ok: false,
      error: String(body.error || 'Lookup failed.'),
      deals: Array.isArray(body.deals) ? body.deals : [],
      query: String(body.query || ''),
    };
  }
  if (!Array.isArray(body.deals)) {
    return { ok: false, error: 'Fleet lookup response is missing deals.', deals: [] };
  }
  return {
    ok: true,
    deals: body.deals,
    query: String(body.query || ''),
    mode: String(body.mode || 'fleet-lookup'),
  };
}

/**
 * @param {{ fleetUrl: string, fleetToken: string, query: string, limit?: number }} opts
 */
export async function lookupDealsViaFleet({
  fleetUrl,
  fleetToken,
  query,
  limit = 15,
  fetchImpl = fetch,
} = {}) {
  const url = buildFleetLookupUrl(fleetUrl);
  const token = String(fleetToken || '').trim();
  if (!url) {
    return {
      ok: false,
      error: 'Set a valid HTTPS Fleet API URL (your Vercel project URL).',
      deals: [],
    };
  }
  if (!token) {
    return { ok: false, error: 'Set the Fleet token before looking up deals.', deals: [] };
  }

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: query, limit }),
    });
    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }
    if (response.status === 401) {
      return {
        ok: false,
        error: 'Fleet token rejected. Update the token in Settings → Integrations.',
        deals: [],
      };
    }
    if (response.status === 503) {
      return {
        ok: false,
        error:
          (json && json.error) ||
          'Fleet server is not ready (check Vercel Zoho env vars).',
        deals: [],
      };
    }
    if (!response.ok && !json) {
      return {
        ok: false,
        error: `Fleet lookup HTTP ${response.status}.`,
        deals: [],
      };
    }
    return parseFleetLookupBody(json);
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || error || 'Fleet lookup failed.'),
      deals: [],
    };
  }
}

/**
 * @param {{ fleetUrl: string, fleetToken: string }} opts
 */
export async function testFleetLookupConnection({
  fleetUrl,
  fleetToken,
  fetchImpl = fetch,
} = {}) {
  const url = buildFleetHealthUrl(fleetUrl);
  const token = String(fleetToken || '').trim();
  if (!url) {
    return { ok: false, error: 'Set a valid HTTPS Fleet API URL.' };
  }
  if (!token) {
    return { ok: false, error: 'Set the Fleet token.' };
  }
  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }
    if (!response.ok) {
      return {
        ok: false,
        error: (json && json.error) || `Fleet health HTTP ${response.status}.`,
      };
    }
    return {
      ok: true,
      mode: String(json?.mode || 'lookup-proxy'),
      authMode: String(json?.authMode || ''),
      deviceId: json?.deviceId ? String(json.deviceId) : '',
      message:
        String(json?.message || '') ||
        'Connected to company fleet — Zoho secrets stay on Vercel.',
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || error || 'Fleet health check failed.'),
    };
  }
}

/**
 * Register this PC with the fleet (shared enrollment token → per-device token).
 * @param {{
 *   fleetUrl: string,
 *   fleetToken: string,
 *   machineId?: string,
 *   hostname?: string,
 *   platform?: string,
 *   hubVersion?: string,
 *   username?: string,
 *   label?: string,
 *   fetchImpl?: typeof fetch,
 * }} opts
 */
export async function registerFleetDevice({
  fleetUrl,
  fleetToken,
  machineId = '',
  hostname = '',
  platform = '',
  hubVersion = '',
  username = '',
  label = '',
  fetchImpl = fetch,
} = {}) {
  const url = buildFleetRegisterUrl(fleetUrl);
  const token = String(fleetToken || '').trim();
  if (!url) {
    return { ok: false, error: 'Set a valid HTTPS Fleet API URL.' };
  }
  if (!token) {
    return { ok: false, error: 'Set the shared office fleet token to enroll this PC.' };
  }
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        machineId,
        hostname,
        platform,
        hubVersion,
        username,
        label: label || hostname,
      }),
    });
    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }
    if (response.status === 401) {
      return {
        ok: false,
        error:
          (json && json.error) ||
          'Enrollment rejected. Use the shared office fleet token (not an old device token).',
      };
    }
    if (!response.ok || !json?.ok || !json?.deviceToken) {
      return {
        ok: false,
        error:
          (json && json.error) ||
          `Fleet enroll HTTP ${response.status}.`,
      };
    }
    return {
      ok: true,
      deviceToken: String(json.deviceToken),
      device: json.device && typeof json.device === 'object' ? json.device : null,
      rotated: Boolean(json.rotated),
      message: String(json.message || 'Device enrolled.'),
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || error || 'Fleet enroll failed.'),
    };
  }
}
