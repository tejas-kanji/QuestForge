/**
 * Wraps signed-in app pages in the (app) group.
 * Do not add app/(app)/page.tsx yet. app/page.tsx already owns /.
 * A second page.tsx in this group would also claim / and the build will fail.
 *
 * TODO(you):
 *   - requireAuthorized() so waiting and logged-out people never see quests.
 *   - Shell: nav, display name from profiles, XP once xp_log exists.
 *   - Put Today at app/(app)/page.tsx only after you remove app/page.tsx
 *     in the same change.
 */

export default function SignedInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
