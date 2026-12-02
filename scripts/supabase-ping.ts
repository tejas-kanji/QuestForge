/**
 * Standalone Supabase connectivity check (loads .env via bun).
 * Usage: bun run supabase:ping
 */

import { formatPingResult, pingSupabase } from "@/lib/supabase/ping";

const result = await pingSupabase();
console.log(formatPingResult(result));
process.exit(result.ok ? 0 : 1);