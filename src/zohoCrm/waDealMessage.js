/**
 * WhatsApp-friendly deal status messages (plain text + *bold* markers).
 * Keep helpers self-contained — these are .toString()-injected into the float popup.
 */

/**
 * Customer-facing paste: name, account, stage, state, and a real Premises only.
 * Never Amount / Probability / Owner / Created (internal CRM noise).
 */
export function formatDealWhatsAppMessage(deal = {}) {
  const name = String(deal.name || '').trim() || 'Deal';
  const account = String(deal.accountName || '').trim();
  // Inline filter — this function is .toString()-injected into the lookup popup.
  const meaningfulPremise = (value) => {
    const v = String(value ?? '').trim();
    if (!v) return '';
    const low = v.toLowerCase();
    if (
      low === 'false' ||
      low === 'true' ||
      low === '0' ||
      low === '1' ||
      low === 'n/a' ||
      low === 'na' ||
      low === 'null' ||
      low === 'undefined' ||
      low === '-' ||
      low === 'none' ||
      low === 'no' ||
      low === 'yes'
    ) {
      return '';
    }
    return v;
  };
  const row = (label, value) => {
    const v = String(value || '').trim();
    return v ? `*${label}:* ${v}` : '';
  };
  const parts = [
    `*Work Update*`,
    '',
    `*${name}*`,
    row('Account', account),
    row('Stage', deal.stage),
    row('State', deal.state),
    row('Premises', meaningfulPremise(deal.premise)),
  ].filter((p, i, arr) => !(p === '' && arr[i - 1] === ''));

  while (parts.length && parts[parts.length - 1] === '') parts.pop();
  return parts.join('\n');
}

/**
 * Digest of all visible deals — Name / Stage / State for WhatsApp.
 */
export function formatDealsWhatsAppDigest(deals = [], query = '') {
  const list = Array.isArray(deals) ? deals : [];
  const q = String(query || '').trim();
  const header = q ? `*Deal status — ${q}*` : `*Deal status*`;
  const countLine = `_${list.length} deal${list.length === 1 ? '' : 's'}_`;

  if (!list.length) {
    return [header, countLine, '', 'No matching deals.'].join('\n');
  }

  const blocks = list.map((deal, i) => {
    const name = String((deal && deal.name) || '').trim() || `Deal ${i + 1}`;
    const rows = [
      `${i + 1}. *${name}*`,
      deal && deal.stage ? `   Stage: ${String(deal.stage).trim()}` : '',
      deal && deal.state ? `   State: ${String(deal.state).trim()}` : '',
    ].filter(Boolean);
    return rows.join('\n');
  });

  return [header, countLine, '', ...blocks].join('\n');
}

/**
 * Compact fact sheet for the AI prep prompt (not paste-ready itself).
 * Customer-facing only — same fields as formatDealWhatsAppMessage.
 * Self-contained — no imports; safe if ever stringified.
 */
export function dealFactsForPrompt(deal = {}) {
  const lines = [];
  const add = (label, value) => {
    const v = String(value ?? '').trim();
    if (v) lines.push(`${label}: ${v}`);
  };
  const meaningfulPremise = (value) => {
    const v = String(value ?? '').trim();
    if (!v) return '';
    const low = v.toLowerCase();
    if (
      low === 'false' ||
      low === 'true' ||
      low === '0' ||
      low === '1' ||
      low === 'n/a' ||
      low === 'na' ||
      low === 'null' ||
      low === 'undefined' ||
      low === '-' ||
      low === 'none' ||
      low === 'no' ||
      low === 'yes'
    ) {
      return '';
    }
    return v;
  };
  add('Deal name', deal.name);
  add('Account', deal.accountName);
  add('Stage', deal.stage);
  add('State', deal.state);
  add('Premises', meaningfulPremise(deal.premise));
  return lines.join('\n');
}

/** Strip model fluff so clipboard text is paste-ready for WhatsApp. */
export function sanitizePreparedWhatsAppMessage(text, fallback = '') {
  let out = String(text || '')
    .replace(/^\uFEFF/, '')
    .trim();
  if (!out) return String(fallback || '').trim();

  // Drop markdown fences if the model wrapped the message.
  out = out.replace(/^```(?:\w+)?\s*\n?([\s\S]*?)\n?```$/m, '$1').trim();
  // Drop common preambles.
  out = out
    .replace(
      /^(here(?:'s| is) (?:your |the )?(?:prepared |rewritten |humanized )?(?:whatsapp )?message[:\s-]*)/i,
      '',
    )
    .replace(/^(sure[,!]?\s*)/i, '')
    .trim();

  // Reject empty or suspiciously short non-fallback results.
  if (out.length < 8) return String(fallback || '').trim();
  return out;
}

/**
 * Prompt: rewrite a single deal note for WhatsApp (main process only).
 */
export function buildDealWhatsAppPrepPrompt(deal = {}) {
  const facts = dealFactsForPrompt(deal);
  const fallback = formatDealWhatsAppMessage(deal);
  return [
    'You are Aspera AI inside Aspera Hub, helping an employee paste a short',
    'WhatsApp note about a Zoho CRM deal to a customer or colleague.',
    'Rewrite the deal facts into a warm, clear, human WhatsApp message.',
    'Rules:',
    '- Use ONLY the facts provided. Do not invent stages, states, codes, or names.',
    '- Include only: deal name, account (if given), stage, state, and Premises when it is a real site/code (e.g. Chandralok).',
    '- NEVER mention Amount, Probability, Owner, Operation Owner, Sub Staff, Process Manager, Created date, Closing date, or boolean premises (true/false).',
    '- Skip Premises entirely when it is missing or useless (false/true/yes/no/n/a).',
    '- Lead with *Work Update* as the title (exact casing). Do not say "Deal update".',
    '- Sound like a helpful colleague — not a CRM export or corporate robot.',
    '- WhatsApp formatting: short lines, *bold* sparingly for names/labels. No markdown fences.',
    '- Light emoji only if natural (0–2). No emoji walls.',
    '- Output ONLY the paste-ready message. No preamble, no quotes around the whole message.',
    '',
    'Deal facts:',
    facts || '(none)',
    '',
    'Deterministic draft (improve this; keep facts accurate):',
    fallback,
  ].join('\n');
}

/**
 * Prompt: rewrite a multi-deal digest for WhatsApp (main process only).
 */
export function buildDealsWhatsAppDigestPrepPrompt(deals = [], query = '') {
  const list = Array.isArray(deals) ? deals : [];
  const fallback = formatDealsWhatsAppDigest(list, query);
  const factBlocks = list
    .slice(0, 12)
    .map((deal, i) => `--- Deal ${i + 1} ---\n${dealFactsForPrompt(deal)}`)
    .join('\n\n');
  const q = String(query || '').trim();
  return [
    'You are Aspera AI inside Aspera Hub, helping an employee paste a short',
    'WhatsApp digest of Zoho CRM deals to a colleague.',
    'Rewrite the deal list into a clear, human WhatsApp message.',
    'Rules:',
    '- Use ONLY the facts provided. Do not invent stages, states, codes, or names.',
    '- Cover every deal in the list (name + stage + state when present).',
    '- NEVER mention Amount, Probability, Owner, Created date, or Closing date.',
    '- Sound like a helpful colleague — not a CRM export.',
    '- WhatsApp formatting: short lines, *bold* sparingly. No markdown fences.',
    '- Light emoji only if natural (0–2). No emoji walls.',
    '- Output ONLY the paste-ready message. No preamble.',
    q ? `Search query context: ${q}` : '',
    '',
    'Deal facts:',
    factBlocks || '(none)',
    '',
    'Deterministic draft (improve this; keep facts accurate):',
    fallback,
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');
}
