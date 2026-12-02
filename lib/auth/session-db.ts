/**
 * Loads `sessions` joined to `users` by `user_id` FK.
 * `profiles` is not required for auth; use it in app UI when you need display_name.
 *
 * Safe for middleware (runs every request) and for server components.
 * Expiry is checked with `Date.now()` after the query so we never rely on a
 * stale timestamp baked into a cached filter string.
 */
import { createServiceClient } from "@/lib/supabase/service-client";

type SessionUserRow = {
  id: string;
  username: string;
  email: string | null;
  role: string;
  is_authorized: boolean;
  disabled_at: string | null;
};

export type SessionRecord = {
  id: string;
  expires_at: string;
  users: SessionUserRow;
};

function sessionIsActive(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() > Date.now();
}

export async function lookupSessionByTokenHash(
  tokenHash: string,
): Promise<SessionRecord | null> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("sessions")
    .select(
      "id, expires_at, users ( id, username, email, role, is_authorized, disabled_at )",
    )
    .eq("token_hash", tokenHash)
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !data) return null;
  if (!sessionIsActive(data.expires_at)) return null;

  const usersRaw = data.users as SessionUserRow | SessionUserRow[] | null;
  const users = Array.isArray(usersRaw) ? usersRaw[0] : usersRaw;
  if (!users || users.disabled_at) return null;

  return {
    id: data.id,
    expires_at: data.expires_at,
    users,
  };
}

