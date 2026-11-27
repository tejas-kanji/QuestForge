/**
 * Session lookup for custom auth.
 *
 * Cookie (browser)  = random secret. httpOnly. Set in lib/auth/cookies.ts.
 * sessions.token_hash = SHA-256 of that secret. Never store the secret.
 *
 * A session is usable when:
 *   token matches, revoked_at is null, expires_at > now(),
 *   users.disabled_at is null.
 *
 * is_authorized is NOT checked here. Callers decide:
 *   requireAuthorized() blocks the app
 *   the waiting page allows a session that is not approved yet
 *
 * TODO(you):
 *   1. Read the cookie.
 *   2. Hash it the same way you hashed it at login.
 *   3. Load sessions joined to users (and profiles if the shell needs the name).
 *   4. Return null when anything above fails.
 * Use the service-role Supabase client. The anon key cannot read these tables.
 */

export type SessionUser = {
  id: string;
  email: string;
  role: "user" | "admin";
  isAuthorized: boolean;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  // TODO(you): implement. Return null until custom auth replaces Supabase Auth.
  return null;
}
