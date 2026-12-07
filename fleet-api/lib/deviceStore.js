/**
 * Fleet device registry.
 * Uses one private Vercel Blob JSON file when BLOB_READ_WRITE_TOKEN is set;
 * falls back to in-memory for local tests.
 * Stores token hashes only — never plaintext device tokens.
 */
import crypto from 'node:crypto';

/** @type {{ version: number, devices: Record<string, object> } | null} */
let memoryRegistry = null;

function useMemory(env = process.env) {
  return !String(env.BLOB_READ_WRITE_TOKEN || '').trim();
}

function registryPath(env = process.env) {
  const secret = String(
    env.FLEET_REGISTRY_SECRET ||
      env.FLEET_ADMIN_SESSION_SECRET ||
      'local-dev-registry',
  )
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 48);
  return `fleet-devices/${secret || 'local'}/registry.json`;
}

function emptyRegistry() {
  return { version: 1, devices: {}, invites: {} };
}

function normalizeRegistry(json) {
  if (!json || typeof json !== 'object') return emptyRegistry();
  return {
    version: Number(json.version) || 1,
    devices:
      json.devices && typeof json.devices === 'object' ? json.devices : {},
    invites:
      json.invites && typeof json.invites === 'object' ? json.invites : {},
  };
}

/** Reset in-memory store (tests only). */
export function resetMemoryDeviceStore() {
  memoryRegistry = emptyRegistry();
}

export function hashDeviceToken(token) {
  return crypto.createHash('sha256').update(String(token || ''), 'utf8').digest('hex');
}

export function generateDeviceId() {
  return crypto.randomBytes(8).toString('hex');
}

export function generateDeviceSecret() {
  return crypto.randomBytes(24).toString('hex');
}

/** Wire format: ahf_<deviceId>_<secret> */
export function formatDeviceToken(deviceId, secret) {
  return `ahf_${deviceId}_${secret}`;
}

export function parseDeviceToken(token) {
  const raw = String(token || '').trim();
  const match = /^ahf_([a-f0-9]{16})_([a-f0-9]{32,64})$/i.exec(raw);
  if (!match) return null;
  return { deviceId: match[1].toLowerCase(), secret: match[2].toLowerCase() };
}

function publicDevice(record) {
  if (!record) return null;
  return {
    id: record.id,
    label: record.label || '',
    hostname: record.hostname || '',
    platform: record.platform || '',
    hubVersion: record.hubVersion || '',
    username: record.username || '',
    machineId: record.machineId || '',
    createdAt: record.createdAt || null,
    lastSeenAt: record.lastSeenAt || null,
    revokedAt: record.revokedAt || null,
    enrollIp: record.enrollIp || '',
    lastIp: record.lastIp || '',
    status: record.revokedAt ? 'revoked' : 'active',
  };
}

async function streamToText(stream) {
  if (!stream) return '';
  if (typeof stream === 'string') return stream;
  const res = new Response(stream);
  return res.text();
}

async function readRegistry(env = process.env) {
  if (useMemory(env)) {
    if (!memoryRegistry) memoryRegistry = emptyRegistry();
    return memoryRegistry;
  }

  const token = env.BLOB_READ_WRITE_TOKEN;
  const pathname = registryPath(env);
  const { get, put } = await import('@vercel/blob');

  try {
    const result = await get(pathname, {
      access: 'private',
      token,
      useCache: false,
    });
    if (!result || result.statusCode === 404) {
      // fall through to create
    } else {
      const text = await streamToText(result.stream);
      const json = text ? JSON.parse(text) : null;
      if (json && typeof json === 'object') {
        return normalizeRegistry(json);
      }
    }
  } catch (error) {
    const msg = String(error?.message || error || '');
    if (!/404|not found|BlobNotFound/i.test(msg)) {
      // If get fails for other reasons, still try create-on-write path below
      // only when clearly missing.
      if (!/not found|404/i.test(msg)) throw error;
    }
  }

  const fresh = emptyRegistry();
  await put(pathname, JSON.stringify(fresh), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    token,
  });
  return fresh;
}

async function writeRegistry(registry, env = process.env) {
  if (useMemory(env)) {
    memoryRegistry = registry;
    return registry;
  }
  const { put } = await import('@vercel/blob');
  await put(registryPath(env), JSON.stringify(registry), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    token: env.BLOB_READ_WRITE_TOKEN,
  });
  return registry;
}

export async function getDevice(deviceId, env = process.env) {
  const id = String(deviceId || '').trim().toLowerCase();
  if (!id) return null;
  const registry = await readRegistry(env);
  return registry.devices[id] || null;
}

export async function saveDevice(record, env = process.env) {
  const id = String(record?.id || '').trim().toLowerCase();
  if (!id) throw new Error('Device id required');
  const registry = await readRegistry(env);
  registry.devices[id] = { ...record, id };
  await writeRegistry(registry, env);
  return registry.devices[id];
}

export async function listDevices(env = process.env) {
  const registry = await readRegistry(env);
  return Object.values(registry.devices)
    .map(publicDevice)
    .sort((a, b) =>
      String(b.lastSeenAt || b.createdAt || '').localeCompare(
        String(a.lastSeenAt || a.createdAt || ''),
      ),
    );
}

export async function findDeviceByMachineId(machineId, env = process.env) {
  const mid = String(machineId || '').trim();
  if (!mid) return null;
  const registry = await readRegistry(env);
  return (
    Object.values(registry.devices).find(
      (d) => d && !d.revokedAt && String(d.machineId || '') === mid,
    ) || null
  );
}

/**
 * Enroll or rotate a device. Returns plaintext token once.
 */
export async function enrollDevice(
  {
    machineId = '',
    label = '',
    hostname = '',
    platform = '',
    hubVersion = '',
    username = '',
    ip = '',
  } = {},
  env = process.env,
) {
  const existing = await findDeviceByMachineId(machineId, env);
  const deviceId = existing?.id || generateDeviceId();
  const secret = generateDeviceSecret();
  const token = formatDeviceToken(deviceId, secret);
  const now = new Date().toISOString();
  const record = {
    id: deviceId,
    tokenHash: hashDeviceToken(token),
    machineId: String(machineId || existing?.machineId || '').trim(),
    label: String(label || existing?.label || hostname || deviceId).trim(),
    hostname: String(hostname || existing?.hostname || '').trim(),
    platform: String(platform || existing?.platform || '').trim(),
    hubVersion: String(hubVersion || existing?.hubVersion || '').trim(),
    username: String(username || existing?.username || '').trim(),
    createdAt: existing?.createdAt || now,
    lastSeenAt: now,
    revokedAt: null,
    enrollIp: existing?.enrollIp || String(ip || '').trim(),
    lastIp: String(ip || '').trim(),
  };
  await saveDevice(record, env);
  return {
    device: publicDevice(record),
    deviceToken: token,
    rotated: Boolean(existing),
  };
}

export async function verifyDeviceToken(token, env = process.env) {
  const parsed = parseDeviceToken(token);
  if (!parsed) return { ok: false };
  const record = await getDevice(parsed.deviceId, env);
  if (!record) return { ok: false };
  if (record.revokedAt) {
    return { ok: false, revoked: true, deviceId: record.id };
  }
  const expected = String(record.tokenHash || '');
  const provided = hashDeviceToken(token);
  if (
    !expected ||
    expected.length !== provided.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  ) {
    return { ok: false };
  }
  return { ok: true, device: record };
}

export async function touchDevice(deviceId, { ip = '' } = {}, env = process.env) {
  const record = await getDevice(deviceId, env);
  if (!record || record.revokedAt) return null;
  record.lastSeenAt = new Date().toISOString();
  if (ip) record.lastIp = String(ip);
  await saveDevice(record, env);
  return publicDevice(record);
}

export async function revokeDevice(deviceId, env = process.env) {
  const record = await getDevice(deviceId, env);
  if (!record) return { ok: false, error: 'Device not found' };
  if (record.revokedAt) return { ok: true, device: publicDevice(record) };
  record.revokedAt = new Date().toISOString();
  record.tokenHash = hashDeviceToken(`revoked-${record.id}-${Date.now()}`);
  await saveDevice(record, env);
  return { ok: true, device: publicDevice(record) };
}

export async function restoreDevice(deviceId, env = process.env) {
  const record = await getDevice(deviceId, env);
  if (!record) return { ok: false, error: 'Device not found' };
  const secret = generateDeviceSecret();
  const token = formatDeviceToken(record.id, secret);
  record.tokenHash = hashDeviceToken(token);
  record.revokedAt = null;
  record.lastSeenAt = new Date().toISOString();
  await saveDevice(record, env);
  return { ok: true, device: publicDevice(record), deviceToken: token };
}

export async function deleteDevice(deviceId, env = process.env) {
  const id = String(deviceId || '').trim().toLowerCase();
  if (!id) return { ok: false, error: 'Device id required' };
  const registry = await readRegistry(env);
  if (!registry.devices[id]) return { ok: false, error: 'Device not found' };
  delete registry.devices[id];
  await writeRegistry(registry, env);
  return { ok: true };
}

/** One-time invite: ahf-inv_<id>_<secret> — enroll only, never lookup. */
export function formatInviteCode(inviteId, secret) {
  return `ahf-inv_${inviteId}_${secret}`;
}

export function parseInviteCode(token) {
  const raw = String(token || '').trim();
  const match = /^ahf-inv_([a-f0-9]{12})_([a-f0-9]{24,64})$/i.exec(raw);
  if (!match) return null;
  return { inviteId: match[1].toLowerCase(), secret: match[2].toLowerCase() };
}

function publicInvite(record) {
  if (!record) return null;
  const now = Date.now();
  const expired = record.expiresAt && Date.parse(record.expiresAt) < now;
  let status = 'open';
  if (record.usedAt) status = 'used';
  else if (expired) status = 'expired';
  return {
    id: record.id,
    label: record.label || '',
    createdAt: record.createdAt || null,
    expiresAt: record.expiresAt || null,
    usedAt: record.usedAt || null,
    usedDeviceId: record.usedDeviceId || '',
    status,
  };
}

export async function createInvite(
  { label = '', ttlMinutes = 60 } = {},
  env = process.env,
) {
  const ttl = Math.min(24 * 60, Math.max(5, Number(ttlMinutes) || 60));
  const inviteId = crypto.randomBytes(6).toString('hex');
  const secret = crypto.randomBytes(16).toString('hex');
  const code = formatInviteCode(inviteId, secret);
  const now = Date.now();
  const record = {
    id: inviteId,
    codeHash: hashDeviceToken(code),
    label: String(label || '').trim(),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttl * 60 * 1000).toISOString(),
    usedAt: null,
    usedDeviceId: '',
  };
  const registry = await readRegistry(env);
  registry.invites[inviteId] = record;
  await writeRegistry(registry, env);
  return { invite: publicInvite(record), inviteCode: code, ttlMinutes: ttl };
}

export async function listInvites(env = process.env) {
  const registry = await readRegistry(env);
  return Object.values(registry.invites || {})
    .map(publicInvite)
    .sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || '')),
    );
}

export async function consumeInvite(code, env = process.env) {
  const parsed = parseInviteCode(code);
  if (!parsed) {
    return { ok: false, error: 'Not an invite code.' };
  }
  const registry = await readRegistry(env);
  const record = registry.invites?.[parsed.inviteId];
  if (!record) {
    return { ok: false, error: 'Invite not found or already removed.' };
  }
  const expected = String(record.codeHash || '');
  const provided = hashDeviceToken(String(code || '').trim());
  if (
    !expected ||
    expected.length !== provided.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  ) {
    return { ok: false, error: 'Invalid invite code.' };
  }
  if (record.usedAt) {
    return { ok: false, error: 'This invite was already used.' };
  }
  if (record.expiresAt && Date.parse(record.expiresAt) < Date.now()) {
    return { ok: false, error: 'This invite has expired. Ask IT for a new one.' };
  }
  return { ok: true, invite: record, registry };
}

export async function markInviteUsed(inviteId, deviceId, env = process.env) {
  const registry = await readRegistry(env);
  const record = registry.invites?.[inviteId];
  if (!record) return { ok: false, error: 'Invite not found' };
  record.usedAt = new Date().toISOString();
  record.usedDeviceId = String(deviceId || '');
  // Burn hash so the plaintext code cannot be replayed even if usedAt is raced
  record.codeHash = hashDeviceToken(`used-${inviteId}-${Date.now()}`);
  registry.invites[inviteId] = record;
  await writeRegistry(registry, env);
  return { ok: true, invite: publicInvite(record) };
}

export async function deleteInvite(inviteId, env = process.env) {
  const id = String(inviteId || '').trim().toLowerCase();
  if (!id) return { ok: false, error: 'Invite id required' };
  const registry = await readRegistry(env);
  if (!registry.invites?.[id]) return { ok: false, error: 'Invite not found' };
  delete registry.invites[id];
  await writeRegistry(registry, env);
  return { ok: true };
}
