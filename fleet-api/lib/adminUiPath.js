/**
 * Public fleet console URL slug (alphanumeric — not the guessable "/admin").
 * File lives at public/<slug>.html so Vercel cleanUrls serves /<slug> only.
 * Keep in sync with public/<slug>.html path mask.
 */
export const FLEET_ADMIN_UI_SLUG = 'ahf7k2m9qx4p';

export function fleetAdminUiPath() {
  return `/${FLEET_ADMIN_UI_SLUG}`;
}
