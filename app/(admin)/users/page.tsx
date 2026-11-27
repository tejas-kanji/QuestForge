/**
 * Route: /users
 * Admin list. This is the screen that sets users.is_authorized.
 *
 * TODO(you):
 *   - requireAdmin() (also call it in app/(admin)/layout.tsx so one gate
 *     covers every future admin page).
 *   - List users: email, role, is_authorized, created_at. Do not select
 *     password_hash.
 *   - Approve / revoke buttons call setAuthorized() in lib/account/authorize.ts.
 *   - The first admin is a manual edit in the Supabase table editor:
 *     is_authorized = true and role = admin on your users row.
 */

export default function AdminUsersPage() {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col gap-3 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Approve accounts
      </h1>
      <p className="text-sm text-muted">
        Stub. Only an authorized admin should reach this page. The button you
        add should update users.is_authorized and nothing else.
      </p>
    </main>
  );
}
