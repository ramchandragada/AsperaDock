#!/usr/bin/env node
/**
 * Generates static SEO landing pages under website/.
 * Run: node scripts/generate-seo-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const WEB = path.join(ROOT, 'website');
const ORIGIN = 'https://asperahub.com';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;

// Asset names match Forge makers + publish scripts (see website/index.html DOWNLOADS).
// Win/mac may lag the Linux version on a given tag — prefer latest.json when present.
function resolveDownloads(version) {
  // Prefer checked-in cache, then /tmp from CI/agent curl, else versioned Forge names.
  const candidates = [
    path.join(WEB, 'latest.json'),
    path.join(ROOT, 'latest.json'),
    '/tmp/latest.json',
  ];
  let files = null;
  for (const p of candidates) {
    try {
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (j.files) {
        files = j.files;
        break;
      }
    } catch {
      /* try next */
    }
  }
  const linux =
    files?.deb?.url ||
    `https://github.com/ramchandragada/AsperaDock/releases/download/v${version}/asperadock_${version}_amd64.deb`;
  const windows =
    files?.win?.url ||
    `https://github.com/ramchandragada/AsperaDock/releases/download/v${version}/AsperaHubSetup-${version}.exe`;
  const macos =
    files?.mac?.url ||
    `https://github.com/ramchandragada/AsperaDock/releases/download/v${version}/AsperaHub-macOS-${version}.dmg`;
  return {
    linux,
    windows,
    macos,
    latest: 'https://github.com/ramchandragada/AsperaDock/releases/latest',
    linuxName: linux.split('/').pop(),
    windowsName: windows.split('/').pop(),
    macosName: macos.split('/').pop(),
  };
}
const DOWNLOADS = resolveDownloads(VERSION);

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/download/', label: 'Download' },
  { href: '/compare/', label: 'Compare' },
  { href: '/privacy/', label: 'Privacy' },
];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function faviconBlock() {
  return `<link rel="icon" type="image/png" sizes="64x64" href="/favicon-64.png">
<link rel="icon" type="image/x-icon" href="/assets/icon.ico">
<link rel="apple-touch-icon" href="/favicon-64.png">
<link rel="manifest" href="/site.webmanifest">`;
}

function brandSvg() {
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#5033a2"/><path fill="#fff" d="M8 22V10h3.2l4.1 7.4L19.4 10H22.6v12h-2.6v-7.1l-3.5 6.1h-1.8l-3.5-6.1V22z"/></svg>`;
}

function header(activePath) {
  const links = NAV.map((n) => {
    const cur = n.href === activePath ? ' aria-current="page"' : '';
    return `<a href="${n.href}"${cur}>${esc(n.label)}</a>`;
  }).join('\n      ');
  return `<header class="site-header">
  <a class="brand" href="/">${brandSvg()} Aspera Hub</a>
  <nav aria-label="Primary">
      ${links}
  </nav>
  <a class="pill" href="/download/">Download free</a>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="foot-links">
    <a href="/">Home</a>
    <a href="/download/">Download</a>
    <a href="/multiple-whatsapp-accounts/">Multiple WhatsApp</a>
    <a href="/arattai-desktop/">Arattai desktop</a>
    <a href="/zoho-mail-desktop-app/">Zoho Mail</a>
    <a href="/zoho-crm-whatsapp/">Zoho CRM + WhatsApp</a>
    <a href="/linux-mint-whatsapp/">Linux Mint</a>
    <a href="/compare/">Compare</a>
    <a href="/alternatives/">Alternatives</a>
    <a href="/privacy/">Privacy</a>
    <a href="https://github.com/ramchandragada/AsperaDock">GitHub</a>
  </div>
  <p>Aspera Hub is free and MIT-licensed. No Hub account. No subscription. macOS is Apple Silicon only — Intel Macs are not supported yet.</p>
  <p>© ${new Date().getFullYear()} Aspera Hub · <a href="https://github.com/ramchandragada/AsperaDock">Star the repo</a> if it helps your desk.</p>
</footer>`;
}

function downloadCards(extraNote = '') {
  return `<div class="dl-grid" id="downloads">
  <article class="dl-card">
    <h3>Linux (.deb)</h3>
    <p>x64 · Debian / Ubuntu / Mint / Zorin</p>
    <a class="btn btn-primary" href="${DOWNLOADS.linux}">Download .deb</a>
    <p><code>${DOWNLOADS.linuxName}</code></p>
  </article>
  <article class="dl-card">
    <h3>Windows</h3>
    <p>x64 installer · unsigned (SmartScreen warning)</p>
    <a class="btn btn-primary" href="${DOWNLOADS.windows}">Download .exe</a>
    <p><code>${DOWNLOADS.windowsName}</code></p>
  </article>
  <article class="dl-card">
    <h3>macOS</h3>
    <p>Apple Silicon only · no Intel yet</p>
    <a class="btn btn-primary" href="${DOWNLOADS.macos}">Download .dmg</a>
    <p><code>${DOWNLOADS.macosName}</code></p>
  </article>
</div>
<p><a href="${DOWNLOADS.latest}">All releases on GitHub</a>${extraNote ? ` · ${extraNote}` : ''}</p>
<noscript>
  <p>JavaScript is off — use the links above, or open <a href="${DOWNLOADS.latest}">the latest GitHub release</a>.</p>
</noscript>`;
}

function faqHtml(items) {
  return `<section class="faq" id="faq">
  <h2>FAQ</h2>
  ${items
    .map(
      (f) => `<details>
    <summary>${esc(f.q)}</summary>
    <p>${f.a}</p>
  </details>`
    )
    .join('\n  ')}
</section>`;
}

function jsonLd(objs) {
  return objs
    .map(
      (o) =>
        `<script type="application/ld+json">${JSON.stringify(o)}</script>`
    )
    .join('\n');
}

function softwareAppLd(extra = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Aspera Hub',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Windows, macOS (Apple Silicon), Linux',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://opensource.org/licenses/MIT',
    url: ORIGIN,
    downloadUrl: DOWNLOADS.latest,
    softwareVersion: VERSION,
    ...extra,
  };
}

function breadcrumbLd(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url.startsWith('http') ? c.url : ORIGIN + c.url,
    })),
  };
}

function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') },
    })),
  };
}

function pageShell({
  path: pagePath,
  title,
  description,
  canonical,
  ogType = 'website',
  crumbs,
  schemas,
  body,
}) {
  const canon = canonical || ORIGIN + pagePath;
  const ogImage = `${ORIGIN}/assets/og-1200x630.jpg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canon}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Aspera Hub">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
${faviconBlock()}
<link rel="stylesheet" href="/assets/seo.css">
${jsonLd(schemas)}
</head>
<body>
${header(pagePath)}
<main class="wrap">
${crumbs
  ? `<p class="crumb">${crumbs
      .map((c, i) =>
        i < crumbs.length - 1
          ? `<a href="${c.url}">${esc(c.name)}</a> / `
          : esc(c.name)
      )
      .join('')}</p>`
  : ''}
${body}
</main>
${footer()}
</body>
</html>
`;
}

function shotPlaceholder(alt, caption) {
  return `<figure class="shot">
  <img src="/assets/screenshots/placeholder-hub.svg" width="1200" height="675" alt="${esc(alt)}" loading="lazy">
  <figcaption>${esc(caption)}</figcaption>
</figure>`;
}

const pages = [];

// --- Multiple WhatsApp ---
{
  const path_ = '/multiple-whatsapp-accounts/';
  const faqs = [
    {
      q: 'Can I run two WhatsApp accounts on one PC for free?',
      a: 'Yes. Aspera Hub is free and MIT-licensed. Add more than one WhatsApp entry in the catalog; each gets its own isolated session so work and personal chats stay separate.',
    },
    {
      q: 'Does this work on Linux, Windows, and Mac?',
      a: 'Yes. Install the .deb (Linux), .exe (Windows), or .dmg (macOS Apple Silicon). Intel Macs are not supported yet.',
    },
    {
      q: 'Is this the same as WhatsApp Desktop?',
      a: 'No. Official WhatsApp Desktop is one account. Hub is a multi-app desk that can host several WhatsApp Web sessions plus Zoho, Gmail, and Arattai.',
    },
    {
      q: 'Will my chats sync to a cloud Hub account?',
      a: 'No. There is no Hub account. Sessions stay on your machine. Optional AI uses your own API keys and never auto-sends.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Multiple WhatsApp Accounts on One PC | Aspera Hub',
      description:
        'Run several WhatsApp accounts on Windows, Mac (Apple Silicon), or Linux — free, open source, isolated sessions. Built for Indian sales desks next to Zoho.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Multiple WhatsApp accounts', url: path_ },
      ],
      schemas: [
        softwareAppLd({
          description:
            'Run multiple WhatsApp accounts on one desktop with isolated sessions.',
        }),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Multiple WhatsApp accounts', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">WhatsApp · multi-account</p>
  <h1>Several WhatsApp accounts on <em>one</em> desk</h1>
  <p class="lede">Aspera Hub is the WhatsApp-first work desk for people who also live in Zoho. Add more than one WhatsApp line — each with its own isolated session — on Linux, Windows, or Mac (Apple Silicon). Free. MIT. No Hub login.</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Download Aspera Hub</a>
    <a class="btn btn-secondary" href="/zoho-crm-whatsapp/">CRM lookup from chat</a>
  </div>
</section>
${shotPlaceholder(
  'Placeholder: Aspera Hub with two WhatsApp accounts open side by side',
  'Screenshot placeholder — two WhatsApp sessions in one window (replace with product capture).'
)}
<article class="prose">
  <h2>Why multi-account WhatsApp on a desktop still hurts</h2>
  <p>Official WhatsApp Desktop and WhatsApp Web are built for <strong>one</strong> signed-in number. Sales and support teams in India routinely run a company line plus a personal line — sometimes three or four team numbers. Browser profiles and second phones work, but they fight for RAM and attention on 8 GB office PCs.</p>
  <p>Aspera Hub puts those sessions in one window: warm apps stay ready, cold apps hibernate after idle, and Low Memory Mode is tuned for Linux Mint Cinnamon/XFCE and similar thin desks.</p>

  <h2>How to run multiple WhatsApp accounts with Hub</h2>
  <ol>
    <li>Install Hub for your OS from the <a href="/download/">download page</a> (Linux .deb, Windows .exe, or macOS .dmg on Apple Silicon).</li>
    <li>Open the catalog and add WhatsApp once for your primary number. Scan the QR as usual.</li>
    <li>Add WhatsApp again for the next number. Hub creates a separate session — cookies and storage do not share.</li>
    <li>Pin the lines you use all day; leave the rest cold so idle RAM stays down.</li>
  </ol>
  <div class="callout"><strong>Safe Mode is on by default</strong> for WhatsApp — a guardrail while you work across lines. You can change behaviour in Settings; read what each toggle does before you flip it.</div>

  <h2>Windows, Mac, and Linux</h2>
  <ul>
    <li><strong>Windows:</strong> unsigned .exe — expect SmartScreen; choose More info → Run anyway. See <a href="/download/">install steps</a>.</li>
    <li><strong>macOS:</strong> Apple Silicon only. Gatekeeper may say the app is damaged or blocked; use Open Anyway from System Settings. Intel Macs are not supported yet.</li>
    <li><strong>Linux:</strong> install the .deb on Mint, Ubuntu, Debian, or Zorin. Prefer Mint/Cinnamon if that is your office standard.</li>
  </ul>

  <h2>What Hub is not</h2>
  <p>Hub does not forward messages between WhatsApp and Arattai. The app catalog is curated — it is not an unlimited “any website” browser. AI polish and summarize need your own keys and never auto-send.</p>
  <p>Compared with <a href="/ferdium-alternative/">Ferdium</a>, Hub leans into WhatsApp + Zoho + Arattai for Indian desks, with CRM deal lookup and fleet enrollment when you need them. See the full <a href="/compare/">comparison table</a>.</p>

  <h2>Download</h2>
  ${downloadCards('Also see <a href="/linux-mint-whatsapp/">Linux Mint low-RAM guide</a>.')}
  ${faqHtml(faqs)}
  <p>Related: <a href="/arattai-desktop/">Arattai desktop</a> · <a href="/zoho-mail-desktop-app/">Zoho Mail desktop</a> · <a href="/">Aspera Hub home</a></p>
</article>`,
    }),
  });
}

// --- Arattai ---
{
  const path_ = '/arattai-desktop/';
  const faqs = [
    {
      q: 'Is there an official Arattai desktop for Linux?',
      a: 'Arattai’s own desktop apps exist for some platforms; Hub is a third-party desk that embeds Arattai Web next to WhatsApp with isolated sessions. Check Zoho/Arattai for their official installers.',
    },
    {
      q: 'Can I use Arattai and WhatsApp in the same window?',
      a: 'Yes. That is a primary Hub workflow — both apps in one desk, separate sessions, optional Low Memory Mode.',
    },
    {
      q: 'Can Hub forward from WhatsApp to Arattai?',
      a: 'No. Cross-app forwarding between WhatsApp and Arattai is not supported. Copy or re-send manually if you must.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Arattai Desktop for Linux, Windows & Mac | Aspera Hub',
      description:
        'Run Arattai next to WhatsApp on one free desktop desk — Linux, Windows, macOS Apple Silicon. Isolated sessions, low-RAM mode for Mint offices.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Arattai desktop', url: path_ },
      ],
      schemas: [
        softwareAppLd({
          description: 'Arattai and WhatsApp in one desktop workspace.',
        }),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Arattai desktop', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Arattai · WhatsApp</p>
  <h1>Arattai on the same desk as WhatsApp</h1>
  <p class="lede">Indian teams often juggle Zoho’s Arattai with customer WhatsApp lines. Aspera Hub runs both in one free, open-source window — Linux, Windows, and macOS (Apple Silicon) — without a Hub account.</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Download free</a>
    <a class="btn btn-secondary" href="/multiple-whatsapp-accounts/">Multiple WhatsApp</a>
  </div>
</section>
${shotPlaceholder(
  'Placeholder: Aspera Hub showing Arattai and WhatsApp tabs',
  'Screenshot placeholder — Arattai beside WhatsApp (replace with product capture).'
)}
<article class="prose">
  <h2>Why teams search for “Arattai desktop”</h2>
  <p>Arattai is part of the Zoho world. Official desktop builds help, but many people still want Arattai <em>next to</em> WhatsApp Web, Zoho Mail, and CRM — not in a separate silo. Browser-only setups sprawl; messenger aggregators like Ferdium historically lacked first-class Arattai focus.</p>
  <p>Hub’s catalog includes Arattai with the same multi-account and isolation model as WhatsApp and Zoho Mail.</p>

  <h2>Linux, Windows, macOS</h2>
  <p>Install Hub once, add Arattai from the catalog, sign in, then add WhatsApp (or more Arattai accounts if you need them). On Linux Mint office PCs, enable Low Memory Mode so cold apps hibernate. On Windows and Mac, expect unsigned-build warnings — documented on the <a href="/download/">download page</a>.</p>

  <h2>Honest limits</h2>
  <ul>
    <li>No forwarding between WhatsApp and Arattai.</li>
    <li>Catalog is curated; not every web app is listed.</li>
    <li>Optional AI needs your keys; it never auto-sends.</li>
  </ul>
  <p>For Zoho CRM deal lookup from a chat, see <a href="/zoho-crm-whatsapp/">Zoho CRM + WhatsApp</a>. For an aggregator comparison, see <a href="/compare/">Compare</a> and <a href="/alternatives/">alternatives</a>.</p>

  <h2>Download</h2>
  ${downloadCards()}
  ${faqHtml(faqs)}
</article>`,
    }),
  });
}

// --- Zoho Mail ---
{
  const path_ = '/zoho-mail-desktop-app/';
  const faqs = [
    {
      q: 'Is Aspera Hub an official Zoho Mail desktop app?',
      a: 'No. Hub is an independent open-source desk that embeds Zoho Mail (and other Zoho apps) in isolated sessions. Zoho also ships its own clients — use whichever fits your policy.',
    },
    {
      q: 'Can I open more than one Zoho Mail account?',
      a: 'Yes. Add Zoho Mail multiple times; each session stays isolated, same pattern as WhatsApp and Gmail.',
    },
    {
      q: 'Does Hub store my Zoho password on a server?',
      a: 'No Hub cloud account. Sessions live on your PC. See the <a href="/privacy/">privacy page</a>.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Zoho Mail Desktop App (Linux, Windows, Mac) | Aspera Hub',
      description:
        'Use Zoho Mail on the desktop next to WhatsApp and CRM — free Aspera Hub for Linux, Windows, and macOS Apple Silicon. Multi-account, local sessions.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Zoho Mail desktop', url: path_ },
      ],
      schemas: [
        softwareAppLd({
          description: 'Zoho Mail in a multi-app desktop workspace.',
        }),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Zoho Mail desktop', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Zoho Mail</p>
  <h1>Zoho Mail on a WhatsApp-first desk</h1>
  <p class="lede">Keep Zoho Mail beside WhatsApp, Arattai, CRM, Books, and WorkDrive in one free MIT-licensed app. Built for people who live in Zoho and still sell on WhatsApp.</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Download Aspera Hub</a>
    <a class="btn btn-secondary" href="/zoho-crm-whatsapp/">CRM from chat</a>
  </div>
</section>
${shotPlaceholder(
  'Placeholder: Zoho Mail open inside Aspera Hub',
  'Screenshot placeholder — Zoho Mail session in Hub.'
)}
<article class="prose">
  <h2>Desktop Zoho Mail without abandoning WhatsApp</h2>
  <p>Searching “Zoho Mail desktop app” usually means you want a dedicated window, notifications, and fewer browser tabs. Hub goes further for sales and support: Mail sits next to the WhatsApp lines and CRM you already use, with warm/cold apps and Low Memory Mode for 8 GB PCs.</p>

  <h2>Multi-account Mail, Gmail, and Zoho suite</h2>
  <p>Add Zoho Mail more than once for separate mailboxes. The same isolation model covers Gmail, Zoho CRM, Books, WorkDrive, and One. Sessions do not share cookies across accounts.</p>

  <h2>Platforms</h2>
  <p>Linux (.deb), Windows (.exe), macOS Apple Silicon (.dmg). Intel Macs are not supported yet. Unsigned Windows/macOS builds show SmartScreen / Gatekeeper prompts — see <a href="/download/">Download</a>.</p>

  <h2>Download</h2>
  ${downloadCards()}
  ${faqHtml(faqs)}
  <p>Related: <a href="/arattai-desktop/">Arattai</a> · <a href="/privacy/">Privacy</a> · <a href="/">Home</a></p>
</article>`,
    }),
  });
}

// --- Zoho CRM WhatsApp ---
{
  const path_ = '/zoho-crm-whatsapp/';
  const faqs = [
    {
      q: 'Which Zoho CRM data centres work?',
      a: 'Deal lookup is built for India, US, EU, AU, JP, and CA data centres. Configure the region that matches your Zoho org.',
    },
    {
      q: 'Does Hub replace Zoho’s official WhatsApp integration?',
      a: 'No. Hub looks up a deal from inside a chat on your desktop. Official Zoho WhatsApp / telephony products are separate — use both if your process needs them.',
    },
    {
      q: 'Will more CRMs be added?',
      a: 'The CRM lookup path is structured so more CRMs can be added later. Today the supported path is Zoho CRM.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Zoho CRM + WhatsApp on Desktop | Aspera Hub',
      description:
        'Look up a Zoho CRM deal from a WhatsApp chat on your PC. Free open-source desk for India, US, EU, AU, JP and CA data centres.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Zoho CRM + WhatsApp', url: path_ },
      ],
      schemas: [
        softwareAppLd({
          description: 'Zoho CRM deal lookup from WhatsApp chat on desktop.',
        }),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Zoho CRM + WhatsApp', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Zoho CRM · WhatsApp</p>
  <h1>CRM deal lookup from inside the chat</h1>
  <p class="lede">When a lead pings WhatsApp, you should not dig through browser tabs for the deal. Aspera Hub is built so Zoho CRM context sits next to the conversation — on a free desktop desk for Linux, Windows, and Mac (Apple Silicon).</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Download free</a>
    <a class="btn btn-secondary" href="/multiple-whatsapp-accounts/">Multi-account WhatsApp</a>
  </div>
</section>
${shotPlaceholder(
  'Placeholder: CRM deal panel beside a WhatsApp chat in Aspera Hub',
  'Screenshot placeholder — deal lookup from chat.'
)}
<article class="prose">
  <h2>The desktop gap in “WhatsApp + Zoho CRM”</h2>
  <p>Most “Zoho CRM WhatsApp integration” results are about official channels, BSP partners, or mobile workflows. Field and inside-sales teams on Linux Mint still need a <em>desk</em>: several WhatsApp numbers, Zoho Mail, and a way to open the deal without leaving the chat.</p>
  <p>Hub’s Zoho CRM lookup is aimed at that desktop habit. Data centres: India, US, EU, AU, JP, and CA. The design leaves room for more CRMs later.</p>

  <h2>Typical setup</h2>
  <ol>
    <li>Install Hub and sign into WhatsApp (add more accounts if the team uses several lines).</li>
    <li>Add Zoho CRM from the catalog and sign in to the correct DC.</li>
    <li>Use Hub’s CRM lookup from the chat context when you need the deal.</li>
  </ol>
  <div class="callout"><strong>Fleet note:</strong> Companies can enroll devices when they need a shared desk standard — covered as an office feature, not the homepage pitch. Details stay in-app and in the README.</div>

  <h2>Download</h2>
  ${downloadCards()}
  ${faqHtml(faqs)}
</article>`,
    }),
  });
}

// --- Compare ---
{
  const path_ = '/compare/';
  const faqs = [
    {
      q: 'Is Aspera Hub free forever?',
      a: 'Hub is MIT-licensed and free to use. There is no Hub subscription. Optional AI needs your own API keys.',
    },
    {
      q: 'Why not just use Ferdium?',
      a: 'Ferdium is excellent and open source. Choose Hub when you want Arattai + Zoho-oriented workflows, CRM deal lookup, fleet enrollment, and Low Memory Mode aimed at Mint office PCs.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Aspera Hub vs Ferdium, Rambox, Franz, Shift',
      description:
        'Honest comparison: price, open source, multi-account free tier, Arattai, Zoho CRM, memory control, and fleet — Aspera Hub vs Ferdium, Rambox, Franz, Shift.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Compare', url: path_ },
      ],
      schemas: [
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Compare', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Comparison</p>
  <h1>Aspera Hub vs the messenger desks</h1>
  <p class="lede">Ferdium, Rambox, Franz, and Shift are real options. This table is honest about where Hub wins for WhatsApp + Zoho desks — and where a general aggregator may still fit better.</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Download Hub free</a>
    <a class="btn btn-secondary" href="/alternatives/">Alternatives hub</a>
  </div>
</section>
<article class="prose">
  <h2>Feature table</h2>
  <p>Competitor pricing and features change; verify on their sites before you buy. Hub column reflects the open-source app as shipped.</p>
  <table class="compare">
    <thead>
      <tr>
        <th scope="col">Criterion</th>
        <th scope="col">Aspera Hub</th>
        <th scope="col">Ferdium</th>
        <th scope="col">Rambox</th>
        <th scope="col">Franz</th>
        <th scope="col">Shift</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Price</th>
        <td>Free (MIT)</td>
        <td>Free (open source)</td>
        <td>Free tier + Pro (~$49/yr typical)</td>
        <td>Free tier + Pro (~$60/yr typical)</td>
        <td>Paid (list ~$199.99/yr)</td>
      </tr>
      <tr>
        <th scope="row">Open source</th>
        <td>Yes</td>
        <td>Yes</td>
        <td>Partial / productized</td>
        <td>Partial / productized</td>
        <td>No</td>
      </tr>
      <tr>
        <th scope="row">Multi-account on free tier</th>
        <td>Yes</td>
        <td>Yes</td>
        <td>Limits on free — check current plan</td>
        <td>Limits on free — check current plan</td>
        <td>Paid product</td>
      </tr>
      <tr>
        <th scope="row">Arattai-oriented desk</th>
        <td>Yes (catalog)</td>
        <td>Not a focus</td>
        <td>Generic web apps</td>
        <td>Generic web apps</td>
        <td>Generic workspaces</td>
      </tr>
      <tr>
        <th scope="row">Zoho CRM deal lookup from chat</th>
        <td>Yes (IN/US/EU/AU/JP/CA)</td>
        <td>No (generic)</td>
        <td>No (generic)</td>
        <td>No (generic)</td>
        <td>No (generic)</td>
      </tr>
      <tr>
        <th scope="row">Memory control / low-RAM desk</th>
        <td>Warm/cold, hibernate, Low Memory Mode</td>
        <td>Service hibernation options</td>
        <td>Varies by plan</td>
        <td>Varies by plan</td>
        <td>Workspace-oriented</td>
      </tr>
      <tr>
        <th scope="row">Company fleet enrollment</th>
        <td>Yes</td>
        <td>Self-managed</td>
        <td>Business plans</td>
        <td>Team plans</td>
        <td>Enterprise positioning</td>
      </tr>
      <tr>
        <th scope="row">Best fit</th>
        <td>WhatsApp-first + Zoho (India desks)</td>
        <td>General FOSS aggregator</td>
        <td>Polished multi-app + sync</td>
        <td>Classic Franz ecosystem</td>
        <td>Heavy multi-account email/browser</td>
      </tr>
    </tbody>
  </table>

  <h2>How to choose</h2>
  <ul>
    <li>Pick <strong>Ferdium</strong> if you want a broad FOSS aggregator and do not need Arattai/Zoho CRM desk features.</li>
    <li>Pick <strong>Rambox / Franz</strong> if you want their sync/pro tooling and accept a subscription.</li>
    <li>Pick <strong>Shift</strong> if budget allows a premium multi-account browser workspace.</li>
    <li>Pick <strong>Aspera Hub</strong> if WhatsApp lines + Zoho (Mail/CRM/Arattai) on Linux Mint-class PCs is the job.</li>
  </ul>
  <p>Station is discontinued; WhatsApp Desktop remains one account. Deep dives: <a href="/ferdium-alternative/">Ferdium alternative</a>, <a href="/rambox-alternative/">Rambox alternative</a>, <a href="/franz-alternative/">Franz alternative</a>.</p>
  ${faqHtml(faqs)}
  ${downloadCards()}
</article>`,
    }),
  });
}

// --- Alternatives index + three alt pages ---
function altPage({ path_, name, title, description, bodyLead, faqs }) {
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title,
      description,
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Alternatives', url: '/alternatives/' },
        { name: name, url: path_ },
      ],
      schemas: [
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Alternatives', url: '/alternatives/' },
          { name: name, url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Alternative</p>
  <h1>${esc(title.split('|')[0].trim())}</h1>
  <p class="lede">${bodyLead}</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="/download/">Try Aspera Hub free</a>
    <a class="btn btn-secondary" href="/compare/">Full comparison table</a>
  </div>
</section>
<article class="prose">
  <h2>When to stay on ${esc(name)}</h2>
  <p>${esc(name)} remains a solid product for many teams. Stay if its sync, catalog, or pricing already fits and you do not need Zoho CRM chat lookup or Arattai-focused layout.</p>
  <h2>When Hub is the better desk</h2>
  <ul>
    <li>Several WhatsApp accounts beside Zoho Mail / CRM / Arattai</li>
    <li>Free MIT licensing with no Hub subscription</li>
    <li>Low Memory Mode for 8 GB Linux Mint / Zorin office PCs</li>
    <li>Company fleet enrollment when IT wants a standard install</li>
  </ul>
  <p>Read the <a href="/compare/">side-by-side table</a>, then <a href="/download/">download Hub</a> and keep ${esc(name)} installed until you are sure.</p>
  ${faqHtml(faqs)}
  ${downloadCards()}
</article>`,
    }),
  });
}

altPage({
  path_: '/ferdium-alternative/',
  name: 'Ferdium',
  title: 'Ferdium Alternative for WhatsApp + Zoho | Aspera Hub',
  description:
    'Looking for a Ferdium alternative? Aspera Hub is free and open source, with Arattai, Zoho CRM chat lookup, and low-RAM mode for Mint desks.',
  bodyLead:
    'Ferdium is the default free open-source messenger aggregator. Aspera Hub is a focused alternative when your desk is WhatsApp-first and Zoho-heavy — including Arattai.',
  faqs: [
    {
      q: 'Is Hub a fork of Ferdium?',
      a: 'No. Hub is its own MIT-licensed project with a curated catalog and Zoho-oriented features.',
    },
    {
      q: 'Can I import Ferdium recipes?',
      a: 'Hub uses its own curated catalog. You add supported apps from Hub’s UI rather than importing Ferdium recipes.',
    },
  ],
});

altPage({
  path_: '/rambox-alternative/',
  name: 'Rambox',
  title: 'Rambox Alternative (Free) | Aspera Hub',
  description:
    'Free Rambox alternative for WhatsApp multi-account and Zoho desks. MIT-licensed Aspera Hub — Linux, Windows, macOS Apple Silicon.',
  bodyLead:
    'Rambox’s Pro tier is a fair paid product. If you want a free desk aimed at WhatsApp + Zoho (with Arattai and CRM lookup), try Aspera Hub before you subscribe.',
  faqs: [
    {
      q: 'Does Hub sync settings to the cloud like Rambox?',
      a: 'Hub has no Hub account or cloud sync subscription. Sessions stay local; fleet enrollment is for company-managed desks.',
    },
  ],
});

altPage({
  path_: '/franz-alternative/',
  name: 'Franz',
  title: 'Franz Alternative for Linux & WhatsApp | Aspera Hub',
  description:
    'Franz alternative that is free for multi-account WhatsApp and Zoho on Linux Mint, Windows, and Mac. Open-source Aspera Hub.',
  bodyLead:
    'Franz popularized the multi-messenger window. Aspera Hub continues that idea for Indian sales desks: WhatsApp lines, Zoho apps, Arattai, and memory controls — without a Hub subscription.',
  faqs: [
    {
      q: 'Is Station still an option?',
      a: 'Station is discontinued. Hub, Ferdium, Rambox, and Franz-family apps are the practical replacements.',
    },
  ],
});

{
  const path_ = '/alternatives/';
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Messenger App Alternatives | Aspera Hub',
      description:
        'Free open-source alternatives to Ferdium, Rambox, Franz, and Shift for WhatsApp + Zoho desks. Compare and download Aspera Hub.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Alternatives', url: path_ },
      ],
      schemas: [
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Alternatives', url: path_ },
        ]),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Alternatives</p>
  <h1>Alternatives to popular messenger desks</h1>
  <p class="lede">Short paths into the comparisons people actually search — then one honest table.</p>
</section>
<article class="prose">
  <ul>
    <li><a href="/ferdium-alternative/">Ferdium alternative</a></li>
    <li><a href="/rambox-alternative/">Rambox alternative</a></li>
    <li><a href="/franz-alternative/">Franz alternative</a></li>
    <li><a href="/compare/">Full comparison (Hub · Ferdium · Rambox · Franz · Shift)</a></li>
  </ul>
  ${downloadCards()}
</article>`,
    }),
  });
}

// --- Linux Mint ---
{
  const path_ = '/linux-mint-whatsapp/';
  const faqs = [
    {
      q: 'How much RAM do I need?',
      a: 'Hub targets 8 GB office PCs with Low Memory Mode (fewer warm apps, hibernate after idle). More RAM is always nicer; the mode exists because Mint thin clients are real.',
    },
    {
      q: 'Cinnamon or XFCE?',
      a: 'Both are common in Mint offices. Hub is validated with Mint/Cinnamon-first habits; XFCE and Zorin users are in scope too.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'WhatsApp on Linux Mint (Low RAM) | Aspera Hub',
      description:
        'WhatsApp desktop workflow for Linux Mint Cinnamon/XFCE and Zorin — multi-account, Low Memory Mode for 8 GB PCs. Free Aspera Hub .deb.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Linux Mint WhatsApp', url: path_ },
      ],
      schemas: [
        softwareAppLd({
          operatingSystem: 'Linux',
          description: 'Low-RAM WhatsApp desk for Linux Mint.',
        }),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Linux Mint WhatsApp', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Linux Mint · 8 GB PCs</p>
  <h1>A low-RAM WhatsApp desk for Mint offices</h1>
  <p class="lede">Office PCs on Linux Mint should not melt under five Chromium tabs of WhatsApp Web. Aspera Hub keeps warm apps ready, hibernates the rest, and ships a .deb for Debian-based Mint and Zorin.</p>
  <div class="cta-row">
    <a class="btn btn-primary" href="${DOWNLOADS.linux}">Download .deb</a>
    <a class="btn btn-secondary" href="/download/">All platforms</a>
  </div>
</section>
${shotPlaceholder(
  'Placeholder: Aspera Hub on Linux Mint with Low Memory Mode',
  'Screenshot placeholder — Hub on Mint.'
)}
<article class="prose">
  <h2>WhatsApp desktop for Linux, without pretending RAM is free</h2>
  <p>“WhatsApp for Linux” usually means WhatsApp Web in a browser or a thin wrapper. Multi-account sales desks need isolation and memory discipline. Hub’s Low Memory Mode and warm/cold apps are aimed at that Mint reality — Cinnamon first, XFCE and Zorin welcome.</p>
  <h2>Install</h2>
  <ol>
    <li>Download the <a href="${DOWNLOADS.linux}">.deb for v${VERSION}</a> (or <a href="${DOWNLOADS.latest}">latest release</a>).</li>
    <li>Install with your preferred tool (<code>apt</code>, GDebi, or double-click in Nemo).</li>
    <li>Add WhatsApp accounts, enable Low Memory Mode if the machine is 8 GB class.</li>
  </ol>
  <p>Also useful: <a href="/multiple-whatsapp-accounts/">multiple accounts guide</a> · <a href="/arattai-desktop/">Arattai</a> · <a href="/zoho-crm-whatsapp/">CRM lookup</a>.</p>
  ${faqHtml(faqs)}
  ${downloadCards()}
</article>`,
    }),
  });
}

// --- Download ---
{
  const path_ = '/download/';
  const faqs = [
    {
      q: 'Are Windows and macOS builds signed?',
      a: 'Not yet. Expect SmartScreen on Windows and Gatekeeper prompts on macOS. Steps below. Linux .deb installs normally via apt/dpkg.',
    },
    {
      q: 'Do you support Intel Macs?',
      a: 'Not yet. macOS builds are Apple Silicon only.',
    },
    {
      q: 'Where are SHA-256 checksums?',
      a: 'Checksums ship with GitHub Releases when published for that version. Open the release assets for v' +
        VERSION +
        ' and verify before you install on locked-down fleets.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Download Aspera Hub for Windows, Mac, Linux',
      description:
        'Download Aspera Hub free: Linux .deb, Windows .exe, macOS Apple Silicon .dmg. Install steps for SmartScreen and Gatekeeper. No account required.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Download', url: path_ },
      ],
      schemas: [
        softwareAppLd(),
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Download', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">v${VERSION}</p>
  <h1>Download Aspera Hub</h1>
  <p class="lede">Free · MIT · no Hub account. Linux, Windows, and macOS (Apple Silicon only — Intel Macs are not supported yet).</p>
</section>
<article class="prose">
  ${downloadCards()}

  <h2>Linux</h2>
  <ol>
    <li>Download <a href="${DOWNLOADS.linux}">${DOWNLOADS.linuxName}</a>.</li>
    <li>Install with <code>sudo apt install ./${DOWNLOADS.linuxName}</code> or your GUI installer (Nemo / GDebi).</li>
    <li>Launch Aspera Hub from the menu. Optimized with Mint/Cinnamon offices in mind.</li>
  </ol>

  <h2>Windows</h2>
  <ol>
    <li>Download <a href="${DOWNLOADS.windows}">${DOWNLOADS.windowsName}</a>.</li>
    <li>If SmartScreen appears: <strong>More info</strong> → <strong>Run anyway</strong>.</li>
    <li>Finish the installer and pin Hub if you use it daily.</li>
  </ol>

  <h2>macOS (Apple Silicon)</h2>
  <ol>
    <li>Download <a href="${DOWNLOADS.macos}">${DOWNLOADS.macosName}</a>.</li>
    <li>Open the DMG and drag Hub to Applications.</li>
    <li>If macOS blocks the app: System Settings → Privacy &amp; Security → <strong>Open Anyway</strong> (wording varies by macOS version).</li>
  </ol>
  <div class="callout"><strong>Intel Macs are not supported yet.</strong> Use Linux or Windows, or an Apple Silicon Mac.</div>

  <h2>System requirements (summary)</h2>
  <ul>
    <li>64-bit OS; see the homepage system-requirements section for OS version floors.</li>
    <li>8 GB RAM workable with Low Memory Mode; 16 GB more comfortable with many warm apps.</li>
    <li>Network access to WhatsApp Web / Zoho as your apps require.</li>
  </ul>
  <p>Release notes and checksums: <a href="${DOWNLOADS.latest}">GitHub Releases</a>.</p>
  ${faqHtml(faqs)}
  <p><a href="/privacy/">Privacy</a> · <a href="/">Features home</a></p>
</article>`,
    }),
  });
}

// --- Privacy ---
{
  const path_ = '/privacy/';
  const faqs = [
    {
      q: 'Do you sell chat data?',
      a: 'No. Hub is a local desktop app. Chats stay in the web apps you sign into (WhatsApp, Zoho, etc.) under those providers’ terms.',
    },
    {
      q: 'What about Sentry / error reporting?',
      a: 'Error reporting is optional and off until you opt in. Details are in Settings when the build includes reporting.',
    },
    {
      q: 'Where do AI keys go?',
      a: 'Bring-your-own-key AI keeps keys for providers you configure. Hub never auto-sends AI output into chats.',
    },
  ];
  pages.push({
    dir: path_,
    html: pageShell({
      path: path_,
      title: 'Privacy | Aspera Hub',
      description:
        'What stays local in Aspera Hub: no Hub account, optional error reporting, bring-your-own AI keys that never auto-send.',
      crumbs: [
        { name: 'Home', url: '/' },
        { name: 'Privacy', url: path_ },
      ],
      schemas: [
        breadcrumbLd([
          { name: 'Home', url: '/' },
          { name: 'Privacy', url: path_ },
        ]),
        faqLd(faqs),
      ],
      body: `
<section class="hero">
  <p class="eyebrow">Privacy</p>
  <h1>Local desk. No Hub account.</h1>
  <p class="lede">Aspera Hub does not require a product login or subscription. Your WhatsApp and Zoho sessions live on the machine; optional tools stay opt-in.</p>
</section>
<article class="prose">
  <h2>What stays local</h2>
  <ul>
    <li>App sessions and partitions for each account you add</li>
    <li>Pins, notes, and settings stored with the desktop app</li>
    <li>No Aspera Hub cloud mailbox of your chats</li>
  </ul>
  <h2>Third-party services you sign into</h2>
  <p>WhatsApp, Zoho, Google, and others apply their own privacy policies when you use those apps inside Hub. Hub is a container, not a substitute for those terms.</p>
  <h2>Error reporting</h2>
  <p>If the build offers Sentry or similar reporting, it is <strong>opt-in</strong>. Leave it off unless you want crash data sent to help fix bugs.</p>
  <h2>AI keys</h2>
  <p>Optional polish / summarize / suggest-reply / catch-up features use <strong>your</strong> API keys. Outputs never auto-send into WhatsApp or Arattai.</p>
  <h2>Contact</h2>
  <p><!-- TODO: replace support@aspera.local with a real support address when one exists -->
  Prefer GitHub Issues on <a href="https://github.com/ramchandragada/AsperaDock">ramchandragada/AsperaDock</a> for bugs and questions. A dedicated support inbox is not published yet (<code>support@aspera.local</code> is a placeholder only — do not email it).</p>
  ${faqHtml(faqs)}
  <p><a href="/download/">Download</a> · <a href="/">Home</a></p>
</article>`,
    }),
  });
}

// Write pages
for (const p of pages) {
  const dir = path.join(WEB, p.dir.replace(/^\//, '').replace(/\/$/, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), p.html);
  console.log('wrote', p.dir);
}

// Screenshot placeholder SVG
const shotDir = path.join(WEB, 'assets', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });
fs.writeFileSync(
  path.join(shotDir, 'placeholder-hub.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eee9ff"/><stop offset="1" stop-color="#dfd6ff"/></linearGradient></defs>
  <rect width="1200" height="675" fill="url(#g)"/>
  <rect x="48" y="48" width="1104" height="579" rx="24" fill="#fff" stroke="#e5e0f2"/>
  <text x="600" y="320" text-anchor="middle" font-family="system-ui,sans-serif" font-size="36" fill="#5033a2" font-weight="700">Aspera Hub — screenshot placeholder</text>
  <text x="600" y="370" text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" fill="#514d67">Replace with a real product capture</text>
</svg>`
);

// OG image (SVG source; also note PNG expected — generate simple PNG via script if possible)
fs.writeFileSync(
  path.join(WEB, 'og-image.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#241d42"/>
  <rect x="0" y="0" width="1200" height="630" fill="#5033a2" opacity="0.35"/>
  <text x="80" y="260" font-family="system-ui,sans-serif" font-size="64" fill="#fff" font-weight="800">Aspera Hub</text>
  <text x="80" y="340" font-family="system-ui,sans-serif" font-size="32" fill="#eee9ff">WhatsApp-first work desk for people who also live in Zoho</text>
  <text x="80" y="520" font-family="system-ui,sans-serif" font-size="24" fill="#cbbfff">asperahub.com · Free · MIT</text>
</svg>`
);

console.log('done', pages.length, 'pages');
