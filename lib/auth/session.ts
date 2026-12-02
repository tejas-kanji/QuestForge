/**
 * Custom session auth (matches Supabase `sessions` + `users`):
 * - Browser: httpOnly cookie `qf_session` holds a random secret (never stored in DB).
 * - Database: `sessions.token_hash` = SHA-256(secret), plus `expires_at` / `revoked_at`.
 * - No JWT, access token, or refresh token — validity is always checked against Postgres.
 */
import {
  clearSessionCookie,
  getSessionCookie,
  setSessionCookie,
} from "@/lib/auth/cookies";
import {
  lookupSessionByTokenHash,
  type SessionRecord,
} from "@/lib/auth/session-db";
import {
  generateToken,
  hashToken,
  SESSION_MS,
} from "@/lib/auth/tokens";
import { createServiceClient } from "@/lib/supabase/service-client";
import { connection } from "next/server";

export type { SessionRecord } from "@/lib/auth/session-db";

export type SessionUser = {
  id: string;
  username: string;
  email: string | null;
  role: "user" | "admin";
  isAuthorized: boolean;
};

export async function createSession(userId: string): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_MS);

  const supabase = createServiceClient();
  const { error } = await supabase.from("sessions").insert({
    user_id: userId,
    token_hash: hashToken(token),
    expires_at: expiresAt.toISOString(),
  });

  if (error) {
    throw new Error("Could not create session");
  }

  await setSessionCookie(token, expiresAt);
}

export async function getSession(): Promise<SessionRecord | null> {
  // Request-bound: do not run during static shell generation (cacheComponents).
  await connection();
  const token = await getSessionCookie();
  if (!token) return null;
  return lookupSessionByTokenHash(hashToken(token));
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = session.users;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role === "admin" ? "admin" : "user",
    isAuthorized: Boolean(user.is_authorized),
  };
}

/** Sign-out only: sets `revoked_at` on the current session row and deletes the cookie. */
export async function deleteSession(): Promise<void> {
  const token = await getSessionCookie();
  if (token) {
    const supabase = createServiceClient();
    await supabase
      .from("sessions")
      .update({
        revoked_at: new Date().toISOString(),
        revoked_reason: "logout",
      })
      .eq("token_hash", hashToken(token))
      .is("revoked_at", null);
  }
  await clearSessionCookie();
}