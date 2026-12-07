/**
 * Public fleet console URL slug (alphanumeric — not the guessable "/admin").
 * Keep in sync with fleet-api/vercel.json rewrites and public/admin.html mask.
 */
export const FLEET_ADMIN_UI_SLUG = 'ahf7k2m9qx4p';

export function fleetAdminUiPath() {
  return `/${FLEET_ADMIN_UI_SLUG}`;
}
