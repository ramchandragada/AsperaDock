import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FLEET_ADMIN_UI_SLUG,
  fleetAdminUiPath,
} from '../fleet-api/lib/adminUiPath.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const vercel = fs.readFileSync(path.join(root, 'fleet-api/vercel.json'), 'utf8');
const adminHtmlPath = path.join(
  root,
  'fleet-api/public',
  `${FLEET_ADMIN_UI_SLUG}.html`,
);
const adminHtml = fs.readFileSync(adminHtmlPath, 'utf8');

test('fleet admin UI uses alphanumeric slug file, not /admin.html', () => {
  assert.match(FLEET_ADMIN_UI_SLUG, /^[a-z0-9]+$/i);
  assert.equal(fleetAdminUiPath(), `/${FLEET_ADMIN_UI_SLUG}`);
  assert.ok(fs.existsSync(adminHtmlPath));
  assert.equal(
    fs.existsSync(path.join(root, 'fleet-api/public/admin.html')),
    false,
  );
  assert.doesNotMatch(vercel, /"source": "\/admin"/);
  assert.match(adminHtml, /alphanumeric/);
  assert.match(adminHtml, /maskConsolePath/);
  assert.match(adminHtml, /String\.fromCharCode/);
  assert.doesNotMatch(adminHtml, /location\.href\s*=\s*['"]\/admin/);
});
