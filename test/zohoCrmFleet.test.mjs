import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  handleZohoCredentialsRequest,
  timingSafeEqualString,
} from '../fleet-api/lib/credentials.js';
import { authorizeEnrollmentRequest, authorizeFleetRequest } from '../fleet-api/lib/auth.js';
import {
  createAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from '../fleet-api/lib/adminAuth.js';
import {
  consumeInvite,
  createInvite,
  enrollDevice,
  markInviteUsed,
  resetMemoryDeviceStore,
  revokeDevice,
  verifyDeviceToken,
} from '../fleet-api/lib/deviceStore.js';
import { handleZohoDealsLookup, zohoEnvReady } from '../fleet-api/lib/zohoLookup.js';
import {
  buildFleetCredentialsUrl,
  normalizeFleetApiUrl,
  parseFleetCredentialsBody,
} from '../src/zohoCrm/fleetPull.js';
import {
  buildFleetHealthUrl,
  buildFleetLookupUrl,
  buildFleetRegisterUrl,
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

test('authorizeFleetRequest rejects missing or wrong bearer', async () => {
  const env = {
    FLEET_BEARER_TOKEN: 'fleet-secret',
    FLEET_SHARED_TOKEN_LOOKUP: '1',
  };
  assert.equal((await authorizeFleetRequest({}, env)).ok, false);
  assert.equal(
    (await authorizeFleetRequest({ authorization: 'Bearer wrong' }, env)).ok,
    false,
  );
  const ok = await authorizeFleetRequest(
    { authorization: 'Bearer fleet-secret' },
    env,
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.mode, 'shared');
});

test('shared token cannot lookup unless FLEET_SHARED_TOKEN_LOOKUP=1', async () => {
  const env = { FLEET_BEARER_TOKEN: 'fleet-secret' };
  const denied = await authorizeFleetRequest(
    { authorization: 'Bearer fleet-secret' },
    env,
  );
  assert.equal(denied.ok, false);
});

test('credential export disabled by default (lookup-proxy)', async () => {
  const env = {
    FLEET_BEARER_TOKEN: 'fleet-secret',
    FLEET_SHARED_TOKEN_LOOKUP: '1',
    ZOHO_CRM_CLIENT_ID: 'id',
    ZOHO_CRM_CLIENT_SECRET: 'sec',
    ZOHO_CRM_REFRESH_TOKEN: 'ref',
  };
  const blocked = await handleZohoCredentialsRequest(
    { authorization: 'Bearer fleet-secret' },
    env,
  );
  assert.equal(blocked.status, 410);
  assert.match(String(blocked.body.error), /lookup/i);
});

test('credential export works only with FLEET_ALLOW_CREDENTIAL_EXPORT=1', async () => {
  const env = {
    FLEET_BEARER_TOKEN: 'fleet-secret',
    FLEET_SHARED_TOKEN_LOOKUP: '1',
    FLEET_ALLOW_CREDENTIAL_EXPORT: '1',
    ZOHO_CRM_CLIENT_ID: 'id',
    ZOHO_CRM_CLIENT_SECRET: 'sec',
    ZOHO_CRM_REFRESH_TOKEN: 'ref',
    ZOHO_CRM_DC: 'in',
  };
  const ok = await handleZohoCredentialsRequest(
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
    buildFleetRegisterUrl('https://fleet.vercel.app'),
    'https://fleet.vercel.app/api/devices/register',
  );
  assert.equal(
    buildFleetCredentialsUrl('https://fleet.vercel.app'),
    'https://fleet.vercel.app/api/zoho-credentials',
  );
});

test('device enroll + revoke blocks device token', async () => {
  resetMemoryDeviceStore();
  const env = { FLEET_BEARER_TOKEN: 'office-enroll' };
  const enrolled = await enrollDevice(
    { machineId: 'pc-1', hostname: 'desk-1', platform: 'linux' },
    env,
  );
  assert.equal(enrolled.ok ?? true, true);
  assert.match(enrolled.deviceToken, /^ahf_/);
  const authOk = await authorizeFleetRequest(
    { authorization: `Bearer ${enrolled.deviceToken}` },
    env,
  );
  assert.equal(authOk.ok, true);
  assert.equal(authOk.mode, 'device');
  await revokeDevice(enrolled.device.id, env);
  const authBad = await authorizeFleetRequest(
    { authorization: `Bearer ${enrolled.deviceToken}` },
    env,
  );
  assert.equal(authBad.ok, false);
  assert.equal((await verifyDeviceToken(enrolled.deviceToken, env)).revoked, true);
});

test('enrollment prefers one-time invite; shared enroll is opt-in', async () => {
  resetMemoryDeviceStore();
  const env = { FLEET_BEARER_TOKEN: 'office-enroll' };
  const enrolled = await enrollDevice({ machineId: 'pc-2' }, env);
  const deniedDevice = await authorizeEnrollmentRequest(
    { authorization: `Bearer ${enrolled.deviceToken}` },
    env,
  );
  assert.equal(deniedDevice.ok, false);
  const deniedShared = await authorizeEnrollmentRequest(
    { authorization: 'Bearer office-enroll' },
    env,
  );
  assert.equal(deniedShared.ok, false);
  const allowedShared = await authorizeEnrollmentRequest(
    { authorization: 'Bearer office-enroll' },
    { ...env, FLEET_ENROLL_WITH_SHARED_TOKEN: '1' },
  );
  assert.equal(allowedShared.ok, true);
  assert.equal(allowedShared.mode, 'shared');

  const invite = await createInvite({ label: 'desk-3', ttlMinutes: 30 }, env);
  const allowedInvite = await authorizeEnrollmentRequest(
    { authorization: `Bearer ${invite.inviteCode}` },
    env,
  );
  assert.equal(allowedInvite.ok, true);
  assert.equal(allowedInvite.mode, 'invite');
  const consumed = await consumeInvite(invite.inviteCode, env);
  assert.equal(consumed.ok, true);
  await markInviteUsed(invite.invite.id, 'dev1', env);
  const reused = await consumeInvite(invite.inviteCode, env);
  assert.equal(reused.ok, false);
});

test('admin session token verifies with secret', () => {
  const env = {
    FLEET_ADMIN_PASSWORD: 'admin-pass',
    FLEET_ADMIN_SESSION_SECRET: 'session-secret-value-32chars-min!!',
  };
  assert.equal(verifyAdminPassword('admin-pass', env), true);
  assert.equal(verifyAdminPassword('nope', env), false);
  const token = createAdminSessionToken(env);
  assert.equal(verifyAdminSessionToken(token, env).ok, true);
  assert.equal(verifyAdminSessionToken('junk', env).ok, false);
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
