/**
 * Edits the public profile. Not login, not approval.
 *
 * TODO(you):
 *   - requireAuthorized() so a waiting account cannot claim a username yet
 *     (or allow it — decide and comment why).
 *   - Only update the signed-in user's row (where id = session user id).
 *   - Username: lowercase, ^[a-z0-9_]{3,20}$, unique among live profiles.
 *   - Reserved names and the 30-day cooldown belong in the SQL trigger
 *     once reserved_usernames exists. Do not only check them in TypeScript.
 */

export async function updateProfile(_input: {
  displayName: string;
  username: string | null;
  bio: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  return { ok: false, error: "TODO: update profiles" };
}
