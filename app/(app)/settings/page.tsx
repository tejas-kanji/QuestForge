/**
 * Route: /settings
 * Profile and, later, user_settings. Not the admin approval screen.
 *
 * TODO(you):
 *   - requireAuthorized().
 *   - Form fields: display name, username, bio.
 *   - Action calls updateProfile() in lib/profile/update.ts.
 *   - Theme, timezone, and reminders wait until user_settings exists in Supabase.
 */

export default function SettingsPage() {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col gap-3 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="text-sm text-muted">
        Stub. This page edits profiles for the signed-in user. Approval stays on
        the admin users page.
      </p>
    </main>
  );
}
