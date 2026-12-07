import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  handleZohoCredentialsRequest,
  timingSafeEqualString,
} from '../fleet-api/lib/credentials.js';
import { authorizeFleetRequest } from '../fleet-api/lib/auth.js';
import { handleZohoDealsLookup, zohoEnvReady } from '../fleet-api/lib/zohoLookup.js';
import {
  buildFleetCredentialsUrl,
  normalizeFleetApiUrl,
  parseFleetCredentialsBody,
} from '../src/zohoCrm/fleetPull.js';
import {
  buildFleetHealthUrl,
  buildFleetLookupUrl,
  parseFleetLookupBody,
} from '../src/zohoCrm/fleetLookup.js';

test('timingSafeEqualString matches equal strings only', () => {
  assert.equal(timingSafeEqualString('abc', 'abc'), true);
  assert.equal(timingSafeEqualString('abc', 'abd'), false);
  assert.equal(timingSafeEqualString('abc', 'abcd'), false);
});

test('extractBearerToken parses Authorization header', () => {
  assert.equal(extractBearerToken('Bearer secret-token'), 'secret-token');
  assert.equal(extractBearerToken('bearer secret-token'), 'secret-token');
  assert.equal(extractBearerToken('Basic x'), '');
  assert.equal(extractBearerToken(''), '');
});

test('authorizeFleetRequest rejects missing or wrong bearer', () => {
  const env = { FLEET_BEARER_TOKEN: 'fleet-secret' };
  assert.equal(authorizeFleetRequest({}, env).ok, false);
  assert.equal(
    authorizeFleetRequest({ authorization: 'Bearer wrong' }, env).ok,
    false,
  );
  assert.equal(
    authorizeFleetRequest({ authorization: 'Bearer fleet-secret' }, env).ok,
    true,
  );
});

test('credential export disabled by default (lookup-proxy)', () => {
  const env = {
    FLEET_BEARER_TOKEN: 'fleet-secret',
    ZOHO_CRM_CLIENT_ID: 'id',
    ZOHO_CRM_CLIENT_SECRET: 'sec',
    ZOHO_CRM_REFRESH_TOKEN: 'ref',
  };
  const blocked = handleZohoCredentialsRequest(
    { authorization: 'Bearer fleet-secret' },
    env,
  );
  assert.equal(blocked.status, 410);
  assert.match(String(blocked.body.error), /lookup/i);
});

test('credential export works only with FLEET_ALLOW_CREDENTIAL_EXPORT=1', () => {
  const env = {
    FLEET_BEARER_TOKEN: 'fleet-secret',
    FLEET_ALLOW_CREDENTIAL_EXPORT: '1',
    ZOHO_CRM_CLIENT_ID: 'id',
    ZOHO_CRM_CLIENT_SECRET: 'sec',
    ZOHO_CRM_REFRESH_TOKEN: 'ref',
    ZOHO_CRM_DC: 'in',
  };
  const ok = handleZohoCredentialsRequest(
    { authorization: 'Bearer fleet-secret' },
    env,
  );
  assert.equal(ok.status, 200);
  assert.equal(ok.body.clientId, 'id');
  assert.equal(ok.body.refreshToken, 'ref');
});

test('zohoEnvReady requires all three Zoho secrets', () => {
  assert.equal(zohoEnvReady({}), false);
  assert.equal(
    zohoEnvReady({
      ZOHO_CRM_CLIENT_ID: 'a',
      ZOHO_CRM_CLIENT_SECRET: 'b',
      ZOHO_CRM_REFRESH_TOKEN: 'c',
    }),
    true,
  );
});

test('handleZohoDealsLookup rejects empty query without calling Zoho', async () => {
  const result = await handleZohoDealsLookup(
    { q: '   ' },
    {
      ZOHO_CRM_CLIENT_ID: 'a',
      ZOHO_CRM_CLIENT_SECRET: 'b',
      ZOHO_CRM_REFRESH_TOKEN: 'c',
    },
  );
  assert.equal(result.ok, false);
  assert.match(result.error, /keyword/i);
});

test('normalizeFleetApiUrl requires https and strips trailing slash', () => {
  assert.equal(
    normalizeFleetApiUrl('https://fleet.vercel.app/'),
    'https://fleet.vercel.app',
  );
  assert.equal(normalizeFleetApiUrl('http://fleet.vercel.app'), '');
  assert.equal(normalizeFleetApiUrl('not a url'), '');
});

test('buildFleetLookupUrl and health URL', () => {
  assert.equal(
    buildFleetLookupUrl('https://fleet.vercel.app'),
    'https://fleet.vercel.app/api/zoho-deals/lookup',
  );
  assert.equal(
    buildFleetHealthUrl('https://fleet.vercel.app'),
    'https://fleet.vercel.app/api/health',
  );
  assert.equal(
    buildFleetCredentialsUrl('https://fleet.vercel.app'),
    'https://fleet.vercel.app/api/zoho-credentials',
  );
});

test('parseFleetLookupBody validates deals payload', () => {
  assert.equal(parseFleetLookupBody(null).ok, false);
  assert.equal(parseFleetLookupBody({ ok: false, error: 'nope' }).ok, false);
  const ok = parseFleetLookupBody({
    ok: true,
    query: 'Acme',
    deals: [{ id: '1', name: 'Acme' }],
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.deals.length, 1);
  assert.equal(ok.query, 'Acme');
});

test('parseFleetCredentialsBody still validates legacy shape', () => {
  const ok = parseFleetCredentialsBody({
    clientId: 'a',
    clientSecret: 'b',
    refreshToken: 'c',
    dc: 'in',
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.clientId, 'a');
});
