/**
 * Wraps every page in the (admin) group. The group name is not in the URL.
 * app/(admin)/users/page.tsx is served at /users.
 *
 * TODO(you):
 *   - Call requireAdmin() from lib/auth/require-auth.ts at the top.
 *   - That redirects non-admins away before any admin UI renders.
 *   - Keep this layout free of quest UI.
 */

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
