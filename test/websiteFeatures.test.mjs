import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'website/index.html'), 'utf8');
const vercel = fs.readFileSync(path.join(root, 'website/vercel.json'), 'utf8');
const siteJs = fs.readFileSync(path.join(root, 'website/site.js'), 'utf8');
const siteConfig = fs.readFileSync(path.join(root, 'website/site-config.js'), 'utf8');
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
  // apt copy lives in site.js (filled from site-config / #deb-ver), not inline HTML
  assert.match(siteJs, /sudo apt install \.\/asperadock_" \+ ver \+ "/);
  assert.match(html, /id="deb-ver"/);
  assert.match(html, /site-config\.js/);
  assert.match(html, /site\.js/);
  assert.match(vercel, /stale-while-revalidate/);
  assert.match(vercel, /frame-ancestors 'none'/);
});

test('website download version lives in site-config only', () => {
  // package.json = Electron app release. site-config.js = download buttons / filenames.
  // They can differ briefly (site points at last verified installers while a new app build ships).
  const m = siteConfig.match(/var VERSION = "(\d+\.\d+\.\d+)"/);
  assert.ok(m, 'site-config.js must define VERSION');
  assert.match(siteConfig, /AsperaHubSetup-" \+ VERSION \+ "\.exe/);
  assert.match(siteConfig, /AsperaHub-macOS-" \+ VERSION \+ "\.dmg/);
  assert.match(siteConfig, /asperadock_" \+ VERSION \+ "_amd64\.deb/);
  // No leftover hard-coded release versions in the HTML (only site-config holds them).
  assert.equal(/\b0\.5\.\d+\b/.test(html), false, 'index.html must not hard-code 0.5.x');
  assert.ok(pkg.version, 'package.json version present');
});
