/**
 * Signup writes users and profiles in one transaction.
 * Add user_settings in Supabase when you are ready, then insert that row here too.
 *
 * Order (docs/database.md):
 *   1. users        email, password_hash, is_authorized defaults to false
 *   2. profiles     id = users.id, display_name
 *   3. user_settings  after you add that table
 *
 * TODO(you):
 *   - Reject a short password before hashing.
 *   - hashPassword() from lib/auth/password.ts.
 *   - Insert with the service-role client.
 *   - On unique email violation, return a generic "could not create account"
 *     (do not reveal whether the email exists, or do, if you prefer to teach
 *     that tradeoff — pick one and comment it).
 *   - Do not set is_authorized. Approval is a separate step.
 *   - Do not create a session here unless you want them on /waiting immediately.
 */

export async function signUpAccount(_input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  return { ok: false, error: "TODO: insert users and profiles" };
}
