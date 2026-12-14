import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'website/index.html'), 'utf8');
const vercel = fs.readFileSync(path.join(root, 'website/vercel.json'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const REQUIRED = [
  'Aspera Notes',
  'Aspera AI',
  'Polish',
  'Use in chat',
  'Catch me up',
  'Chrome extensions',
  'Chrome Web Store',
  'Google web search',
  'Ctrl+E',
  'Ctrl+Shift+N',
  'Zoho CRM lookup',
  'Notification center',
  'PDF preview',
  'never auto-sends',
  'SHA-256',
  'warm',
  'WhatsApp',
  'Arattai',
  'Gmail',
  'Zoho Mail',
  'Zoho CRM',
  'Zoho Books',
  'Zoho One',
  'WhatsApp Safe Mode',
  '5 by default, up to 7',
  'screen locks or your PC sleeps',
  'Keep warm',
  'Local only',
  'Hub pins (Arattai only)',
  'Arattai only',
  // Documented feature guide (visitor-facing)
  'Features —',
  'Summarize with Aspera AI',
  'Operation Owner',
  'Sub Staff',
  'Process Manager Assigned',
  'Premises',
  // Shell extras visitors asked to see documented
  'Aspera Connect',
  'Copy link',
  'Copy link address',
  'Zoom in / Zoom out',
  'Back / Forward',
  'Settings — full control',
  'Open in Hub tab',
  'Open in default browser',
  'What is Catch me up?',
  'What is Aspera Connect?',
  'What can I change in Settings?',
];

test('asperahub.com lists current Hub features', () => {
  for (const phrase of REQUIRED) {
    assert.ok(html.includes(phrase), `website should mention "${phrase}"`);
  }
});

test('asperahub.com is truthful about pins and Forward', () => {
  assert.equal(
    /Forward with Aspera Hub/i.test(html),
    false,
    'Forward with Hub must not be advertised',
  );
  assert.equal(/Hub pins \+ cross-app Forward/i.test(html), false);
  assert.equal(/Works across both messaging apps/.test(html), false);
  assert.equal(/WhatsApp after Safe Mode off/.test(html), false);
  assert.equal(
    /Right-click a chat in <b>WhatsApp<\/b> or <b>Arattai<\/b>/.test(html),
    false,
    'Must not claim WhatsApp Hub pins',
  );
  assert.match(html, /Hub pins \(Arattai only\)/);
  assert.match(html, /WhatsApp Hub pins are not offered/);
  assert.match(html, /Do Hub pins work on WhatsApp\?/);
  assert.match(html, /Can Hub forward a WhatsApp message to Arattai/);
  assert.match(html, /Cross-app Forward/);
  assert.match(html, /Not available/);
  assert.match(html, /Aspera catalog only/);
  assert.equal(/arbitrary HTTPS apps/i.test(html), true);
});

test('website audit P0 copy and a11y guards', () => {
  assert.equal(/you can enable it/i.test(html), false);
  assert.equal(/Every tab stays alive/.test(html), false);
  assert.equal(/Linus Torvalds/.test(html), false);
  assert.match(html, /scroll-padding-top:76px/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /scope="row"/);
  assert.match(html, /:focus-visible/);
  assert.match(html, /assets\/og-1200x630\.jpg/);
  assert.match(html, /application\/ld\+json/);
  assert.equal(html.includes('fonts.googleapis.com'), false);
  assert.match(html, /sudo apt install/);
  assert.match(html, /id="deb-ver"/);
  // Single-file production site (no separate site.js / site-config.js)
  assert.equal(fs.existsSync(path.join(root, 'website/site.js')), false);
  assert.equal(fs.existsSync(path.join(root, 'website/site-config.js')), false);
  assert.match(vercel, /stale-while-revalidate/);
  assert.match(vercel, /frame-ancestors 'none'/);
  assert.match(vercel, /Strict-Transport-Security/);
});

test('website download filenames track the const version', () => {
  const m = html.match(/const version=['"](\d+\.\d+\.\d+)['"]/);
  assert.ok(m, 'index.html must define const version');
  const version = m[1];
  const esc = version.replace(/\./g, '\\.');
  // Linux .deb and macOS .dmg track const version. Windows Setup is published
  // on its own pipeline and can lag; the href must still be a real release file.
  assert.equal(version, pkg.version);
  assert.match(html, new RegExp(`asperadock_${esc}_amd64\\.deb`));
  assert.match(html, new RegExp(`AsperaHub-macOS-${esc}\\.dmg`));
  assert.match(html, /AsperaHubSetup-\d+\.\d+\.\d+\.exe/);
  assert.match(html, /id="platformSha"/);
  assert.match(html, /sha256:'[a-f0-9]{64}'/);
  assert.doesNotMatch(html, /Offline release preview/);
  assert.ok(pkg.version, 'package.json version present');
});
test('header nav omits Memory, Settings map, Shortcuts, and duplicate Download link', () => {
  const nav = html.match(/<header>[\s\S]*?<nav>([\s\S]*?)<\/nav>/)?.[1] || '';
  assert.doesNotMatch(nav, /Memory/);
  assert.doesNotMatch(nav, /Settings map/);
  assert.doesNotMatch(nav, /Shortcuts/);
  assert.doesNotMatch(nav, />Download</);
  assert.match(nav, /Who it/);
  assert.match(nav, /Interactive demo/);
  assert.match(nav, /Features/);
  assert.match(nav, /Requirements/);
  assert.match(nav, /FAQ/);
  assert.match(html, /header>[\s\S]*?<button class="pill" data-open="download">/);
});

test('website and product copy never mention Electron by name', () => {
  assert.doesNotMatch(html, /Electron/i);
  const about = fs.readFileSync(path.join(root, 'src/aboutCopy.js'), 'utf8');
  assert.doesNotMatch(about, /Electron \$\{|`Electron |Electron \$\{/);
  assert.doesNotMatch(about, /Electron \$\{electronVersion\}|`Electron /);
  const settingsHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(settingsHtml, /Electron/i);
  const updateNotes = fs.readFileSync(path.join(root, 'src/updateNotes.js'), 'utf8');
  assert.doesNotMatch(
    updateNotes,
    /Electron is bundled|includes Electron|Electron runtime is bundled(?![\s\S]*replace)/i,
  );
  // Dialog copy itself must not advertise Electron
  assert.match(updateNotes, /The package is about 85 MB\./);
  assert.doesNotMatch(updateNotes, /85 MB \(Electron/);
});

test('website lists system requirements for Linux, Windows, and macOS', () => {
  assert.match(html, /id="requirements"/);
  assert.match(html, /System <em>requirements\.<\/em>/);
  assert.match(html, /Minimum/);
  assert.match(html, /Full-fledged \/ extreme/);
  assert.match(html, /Low Memory Mode/);
  assert.match(html, /2–3 warm apps|2-3 warm apps|2–3 apps/);
  assert.match(html, /16\s*&nbsp;GB|16\s*GB/);
  assert.match(html, /5 by default, up to 7|5–7 warm apps|5-7 warm apps/);
  assert.match(html, /Apple Silicon only/);
  assert.match(html, /Windows 10 or 11/);
  assert.match(html, /Linux Mint/);
  assert.match(html, /What are the system requirements\?/);
});

test('website interactive boot does not bind missing #source nav link', () => {
  // Cutover removed nav a[href="#source"]; naked .onclick on null aborts FAQ/matrix/catalog init.
  assert.equal(
    /document\.querySelector\(['"]a\[href="#source"\]['"]\)\.onclick\s*=/.test(html),
    false,
    'unguarded a[href="#source"] onclick must not remain',
  );
  assert.match(html, /srcLink\s*=\s*document\.querySelector/);
});
