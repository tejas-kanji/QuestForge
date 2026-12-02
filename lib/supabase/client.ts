/**
 * Client-side Supabase is intentionally disabled. All database access runs on the server
 * via lib/supabase/server.ts with the secret key.
 */
export function createClient(): never {
  throw new Error(
    "Browser Supabase client is disabled. Use server actions or route handlers instead.",
  );
}