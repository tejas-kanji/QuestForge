export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { formatPingResult, pingSupabase } = await import("@/lib/supabase/ping");
  const result = await pingSupabase();
  console.log(formatPingResult(result));
  if (!result.ok) {
    console.warn("[supabase-ping] Fix env or Supabase project before relying on auth/data.");
  }
}