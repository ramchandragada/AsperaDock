/**
 * Server-side Zoho CRM Deal lookup for Aspera Hub fleet.
 * Zoho secrets never leave this process.
 */
import {
  buildDealsSearchCriteria,
  mapDealRecords,
  resolveZohoCrmDc,
  sanitizeDealQuery,
} from './dealsMap.js';

const ACCESS_TOKEN_SKEW_MS = 10 * 60 * 1000;

/** @type {{ token: string, expiresAt: number, apiDomain: string, crmHost: string } | null} */
let cachedAccess = null;

export function clearFleetAccessCache() {
  cachedAccess = null;
}

export function readZohoEnv(env = process.env) {
  const clientId = String(env.ZOHO_CRM_CLIENT_ID || '').trim();
  const clientSecret = String(env.ZOHO_CRM_CLIENT_SECRET || '').trim();
  const refreshToken = String(env.ZOHO_CRM_REFRESH_TOKEN || '').trim();
  const dc = resolveZohoCrmDc(env.ZOHO_CRM_DC || 'in');
  return { clientId, clientSecret, refreshToken, dc };
}

export function zohoEnvReady(env = process.env) {
  const { clientId, clientSecret, refreshToken } = readZohoEnv(env);
  return Boolean(clientId && clientSecret && refreshToken);
}

async function postToken(accountsUrl, params) {
  const body = new URLSearchParams(params);
  const res = await fetch(`${accountsUrl.replace(/\/$/, '')}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error || !json.access_token) {
    const msg =
      json.error_description ||
      json.message ||
      json.error ||
      `Token request failed (${res.status})`;
    throw new Error(String(msg));
  }
  return json;
}

export async function getFleetAccessToken(env = process.env) {
  if (
    cachedAccess?.token &&
    cachedAccess.expiresAt - ACCESS_TOKEN_SKEW_MS > Date.now()
  ) {
    return cachedAccess;
  }

  const { clientId, clientSecret, refreshToken, dc } = readZohoEnv(env);
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Zoho CRM credentials are incomplete on the server.');
  }

  const json = await postToken(dc.accountsUrl, {
    grant_type: 'refresh_token',
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
  });

  const expiresIn = Number(json.expires_in) || 3600;
  const apiDomain = String(json.api_domain || dc.apiDomain).trim();
  cachedAccess = {
    token: String(json.access_token),
    expiresAt: Date.now() + expiresIn * 1000,
    apiDomain,
    crmHost: dc.crmHost,
  };
  return cachedAccess;
}

async function fetchDealsSearch(apiDomain, token, searchParams) {
  const url = new URL(`${apiDomain.replace(/\/$/, '')}/crm/v8/Deals/search`);
  for (const [k, v] of Object.entries(searchParams)) {
    if (v != null && v !== '') url.searchParams.set(k, v);
  }
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
  });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

/**
 * @param {string} query
 * @param {{ env?: object, limit?: number }} [opts]
 */
export async function searchDealsOnFleet(query, { env = process.env, limit = 15 } = {}) {
  const q = sanitizeDealQuery(query);
  if (!q) {
    return { ok: false, error: 'Select a keyword to look up.', deals: [], query: '' };
  }
  if (!zohoEnvReady(env)) {
    return {
      ok: false,
      error: 'Zoho CRM credentials are incomplete on the server.',
      deals: [],
      query: q,
    };
  }

  const access = await getFleetAccessToken(env);
  const criteria = buildDealsSearchCriteria(q);
  let { res, json } = await fetchDealsSearch(access.apiDomain, access.token, {
    criteria,
    per_page: String(Math.min(200, Math.max(1, limit))),
  });

  const noData =
    res.status === 204 ||
    res.status === 404 ||
    json?.code === 'NO_CONTENT' ||
    (!json?.data && res.ok);

  if (!res.ok || noData || !Array.isArray(json?.data) || !json.data.length) {
    const word = await fetchDealsSearch(access.apiDomain, access.token, {
      word: q,
      per_page: String(Math.min(200, Math.max(1, limit))),
    });
    if (word.res.ok && Array.isArray(word.json?.data) && word.json.data.length) {
      res = word.res;
      json = word.json;
    } else if (!res.ok && !word.res.ok) {
      const msg =
        json?.message ||
        word.json?.message ||
        json?.code ||
        `Zoho CRM search failed (${res.status || word.res.status})`;
      return { ok: false, error: String(msg), deals: [], query: q };
    }
  }

  const deals = mapDealRecords(json, { crmHost: access.crmHost }).slice(
    0,
    limit,
  );
  return { ok: true, deals, query: q, mode: 'fleet-lookup' };
}

/**
 * Validate request body + run lookup.
 * @param {unknown} body
 * @param {object} [env]
 */
export async function handleZohoDealsLookup(body, env = process.env) {
  const payload = body && typeof body === 'object' ? body : {};
  const query = String(payload.q || payload.query || payload.selectionText || '');
  const limit = Number(payload.limit) || 15;
  try {
    return await searchDealsOnFleet(query, { env, limit });
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || error || 'Lookup failed.'),
      deals: [],
      query: sanitizeDealQuery(query),
    };
  }
}
