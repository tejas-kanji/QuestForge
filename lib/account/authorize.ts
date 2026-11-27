/**
 * Admin approval. Flips users.is_authorized.
 *
 * TODO(you):
 *   - Call requireAdmin() before this runs.
 *   - Update by user id, not by email typed into a form, so a typo cannot
 *     approve the wrong row.
 *   - Setting is_authorized back to false removes app access on the next request.
 *   - Do not use this to bootstrap the first admin. Set is_authorized and
 *     role in the Supabase table editor on your own users row.
 */

export async function setAuthorized(
  _userId: string,
  _isAuthorized: boolean,
): Promise<void> {
  throw new Error("TODO: update users.is_authorized");
}
