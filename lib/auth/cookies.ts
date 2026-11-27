/**
 * Session cookie helpers.
 *
 * TODO(you):
 *   1. Generate a random secret (32 bytes, base64url).
 *   2. Store SHA-256(secret) in sessions.token_hash.
 *   3. Set an httpOnly, secure (in production), sameSite=lax cookie
 *      with the raw secret. Path /.
 *   4. clearSessionCookie() on logout. Also set sessions.revoked_at.
 *
 * Name the cookie once, here, and reuse it from middleware and actions.
 */

export const SESSION_COOKIE = "qf_session";

export async function setSessionCookie(_token: string): Promise<void> {
  // TODO(you): cookies().set(...) from next/headers.
  throw new Error("TODO: set the session cookie");
}

export async function clearSessionCookie(): Promise<void> {
  // TODO(you): cookies().delete(SESSION_COOKIE).
  throw new Error("TODO: clear the session cookie");
}
