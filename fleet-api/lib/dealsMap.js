/**
 * Deal search helpers for the fleet lookup proxy (no Electron).
 * Kept inside fleet-api so Vercel Root Directory=fleet-api stays self-contained.
 */

const MAX_QUERY_LEN = 80;

export function sanitizeDealQuery(raw) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_QUERY_LEN);
}

export function escapeZohoCriteriaValue(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/:/g, '\\:');
}

export function buildDealsSearchCriteria(query) {
  const q = sanitizeDealQuery(query);
  if (!q) return '';
  const v = escapeZohoCriteriaValue(q);
  return `((Deal_Name:contains:${v})or(Account_Name:contains:${v}))`;
}

function nameOf(field) {
  if (!field) return '';
  if (typeof field === 'string') return field.trim();
  if (typeof field === 'object') {
    return String(field.name || field.Name || field.display_value || '').trim();
  }
  return '';
}

function scalarOf(field) {
  if (field == null || field === '') return '';
  if (
    typeof field === 'string' ||
    typeof field === 'number' ||
    typeof field === 'boolean'
  ) {
    return String(field).trim();
  }
  if (typeof field === 'object') {
    return String(
      field.name ||
        field.Name ||
        field.display_value ||
        field.value ||
        '',
    ).trim();
  }
  return '';
}

function pickField(raw, names = []) {
  if (!raw || typeof raw !== 'object') return '';
  const entries = Object.entries(raw);
  for (const want of names) {
    const target = String(want || '').toLowerCase();
    for (const [key, value] of entries) {
      if (String(key).toLowerCase() === target) {
        const text = scalarOf(value);
        if (text) return text;
      }
    }
  }
  return '';
}

function pickFieldByPattern(raw, pattern) {
  if (!raw || typeof raw !== 'object' || !pattern) return '';
  for (const [key, value] of Object.entries(raw)) {
    if (!pattern.test(String(key))) continue;
    const text = scalarOf(value);
    if (text) return text;
  }
  return '';
}

function formatZohoDateTime(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) return raw;
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return raw;
  }
}

export function mapDealRecord(raw, { crmHost = 'https://crm.zoho.in' } = {}) {
  const id = String(raw?.id || '').trim();
  const name =
    String(raw?.Deal_Name || raw?.deal_name || '').trim() || 'Untitled deal';
  const stage = String(raw?.Stage || raw?.stage || '').trim();
  const amount = raw?.Amount ?? raw?.amount ?? null;
  const closingDate = String(
    raw?.Closing_Date || raw?.closing_date || '',
  ).trim();
  const accountName = nameOf(raw?.Account_Name || raw?.account_name);
  const ownerName = nameOf(raw?.Owner || raw?.owner);
  // Office label is "Operation Owner" — prefer the custom CRM field, else Owner.
  const operationOwner =
    pickField(raw, [
      'Operation_Owner',
      'Operation_Owner_Name',
      'Operations_Owner',
      'OperationOwner',
    ]) ||
    pickFieldByPattern(raw, /operation[_\s]?owner/i) ||
    ownerName;
  const createdTimeRaw = pickField(raw, ['Created_Time', 'created_time']);
  const createdTime = formatZohoDateTime(createdTimeRaw) || createdTimeRaw;
  const state =
    pickField(raw, ['State', 'Billing_State', 'Shipping_State']) ||
    pickFieldByPattern(raw, /^state$/i);
  // Premises = allocation site (e.g. Chandralok), not a boolean flag.
  const premise =
    pickField(raw, [
      'Premises',
      'Premise',
      'Premise_Name',
      'Premise_Compliance',
      'Premise_Compliance_Code',
    ]) || pickFieldByPattern(raw, /premise/i);
  const subStaff =
    pickField(raw, ['Sub_Staff', 'Sub_Staff_Name', 'SubStaff', 'Sub_Staffs']) ||
    pickFieldByPattern(raw, /sub[_\s]?staff/i);
  const processManagerAssigned =
    pickField(raw, [
      'Process_Manager_Assigned',
      'Process_Manager',
      'Process_Manager_Name',
      'ProcessManagerAssigned',
    ]) || pickFieldByPattern(raw, /process[_\s]?manager/i);
  const webUrl =
    String(raw?.$web_url || raw?.web_url || '').trim() ||
    (id
      ? `${String(crmHost).replace(/\/$/, '')}/crm/EntityInfo.do?module=Deals&id=${encodeURIComponent(id)}`
      : '');

  return {
    id,
    name,
    stage,
    amount: amount == null || amount === '' ? null : Number(amount),
    closingDate,
    accountName,
    ownerName,
    operationOwner,
    createdTime,
    state,
    premise,
    subStaff,
    processManagerAssigned,
    webUrl,
  };
}

export function mapDealRecords(payload, opts = {}) {
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];
  return rows.map((row) => mapDealRecord(row, opts)).filter((d) => d.id);
}

export const ZOHO_CRM_DCS = Object.freeze([
  {
    id: 'in',
    accountsUrl: 'https://accounts.zoho.in',
    apiDomain: 'https://www.zohoapis.in',
    crmHost: 'https://crm.zoho.in',
  },
  {
    id: 'com',
    accountsUrl: 'https://accounts.zoho.com',
    apiDomain: 'https://www.zohoapis.com',
    crmHost: 'https://crm.zoho.com',
  },
  {
    id: 'eu',
    accountsUrl: 'https://accounts.zoho.eu',
    apiDomain: 'https://www.zohoapis.eu',
    crmHost: 'https://crm.zoho.eu',
  },
  {
    id: 'com.au',
    accountsUrl: 'https://accounts.zoho.com.au',
    apiDomain: 'https://www.zohoapis.com.au',
    crmHost: 'https://crm.zoho.com.au',
  },
  {
    id: 'jp',
    accountsUrl: 'https://accounts.zoho.jp',
    apiDomain: 'https://www.zohoapis.jp',
    crmHost: 'https://crm.zoho.jp',
  },
  {
    id: 'ca',
    accountsUrl: 'https://accounts.zohocloud.ca',
    apiDomain: 'https://www.zohoapis.ca',
    crmHost: 'https://crm.zohocloud.ca',
  },
]);

export function resolveZohoCrmDc(dcId = 'in') {
  const id = String(dcId || 'in').trim().toLowerCase();
  return ZOHO_CRM_DCS.find((d) => d.id === id) || ZOHO_CRM_DCS[0];
}
