/**
 * Fleet device registry.
 * Uses one Vercel Blob JSON file when BLOB_READ_WRITE_TOKEN is set;
 * falls back to in-memory for local tests.
 * Stores token hashes only — never plaintext device tokens.
 *
 * Note: current @vercel/blob SDK only allows access:"public". The registry
 * pathname includes a secret segment so the URL is not guessable.
 */
import crypto from 'node:crypto';

/** @type {{ version: number, devices: Record<string, object> } | null} */
let memoryRegistry = null;
/** @type {string | null} */
let cachedBlobUrl = null;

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
  return { version: 1, devices: {} };
}

/** Reset in-memory store (tests only). */
export function resetMemoryDeviceStore() {
  memoryRegistry = emptyRegistry();
  cachedBlobUrl = null;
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

async function readRegistry(env = process.env) {
  if (useMemory(env)) {
    if (!memoryRegistry) memoryRegistry = emptyRegistry();
    return memoryRegistry;
  }

  const token = env.BLOB_READ_WRITE_TOKEN;
  const pathname = registryPath(env);
  const { list, put } = await import('@vercel/blob');

  // Prefer cached URL from last put; otherwise discover via list.
  let url = cachedBlobUrl;
  if (!url) {
    const page = await list({ prefix: pathname, token, limit: 10 });
    const hit = (page.blobs || []).find((b) => b.pathname === pathname);
    url = hit?.url || null;
  }

  if (!url) {
    const fresh = emptyRegistry();
    const saved = await put(pathname, JSON.stringify(fresh), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
      token,
    });
    cachedBlobUrl = saved.url;
    return fresh;
  }

  const res = await fetch(url, { cache: 'no-store' });
  if (res.status === 404) {
    return emptyRegistry();
  }
  if (!res.ok) {
    throw new Error(`Device registry read failed (${res.status})`);
  }
  const json = await res.json().catch(() => null);
  if (!json || typeof json !== 'object') return emptyRegistry();
  if (!json.devices || typeof json.devices !== 'object') {
    return { version: 1, devices: {} };
  }
  return json;
}

async function writeRegistry(registry, env = process.env) {
  if (useMemory(env)) {
    memoryRegistry = registry;
    return registry;
  }
  const { put } = await import('@vercel/blob');
  const saved = await put(registryPath(env), JSON.stringify(registry), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    token: env.BLOB_READ_WRITE_TOKEN,
  });
  cachedBlobUrl = saved.url;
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
