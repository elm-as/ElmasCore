/**
 * Runtime switches for back-office features.
 *
 * BACKEND_ENABLED: when false, the site never calls Supabase and serves the versioned
 * catalogue, local team profiles and a session-only guestbook.
 * ADMIN_PORTAL_ENABLED: when false, the /sys-portal-admin route and its bundle are not built.
 *
 * Re-enable both only once the Supabase RLS policies in supabase_migration.sql are applied.
 */
export const BACKEND_ENABLED = false;
export const ADMIN_PORTAL_ENABLED = false;
