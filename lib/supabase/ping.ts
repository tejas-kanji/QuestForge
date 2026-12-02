import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseEnv,
  getSupabaseUrl,
  resolveSupabaseEnvNames,
} from "@/lib/supabase/env";

export type SupabasePingResult = {
  ok: boolean;
  url: string;
  env: { ok: true; keySource: string; urlSource: string } | { ok: false; error: string };
  authHealth: { ok: boolean; status?: number; body?: string; error?: string };
  restProbe?: { ok: boolean; error?: string };
};

export async function pingSupabase(): Promise<SupabasePingResult> {
  let url: string;
  let key: string;

  try {
    ({ url, key } = getSupabaseEnv());
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      url: getSupabaseUrl() ?? "",
      env: { ok: false, error: message },
      authHealth: { ok: false, error: "skipped (env)" },
    };
  }

  const { url: urlSource, secret: keySource } = resolveSupabaseEnvNames();

  const authHeaders = {
    apikey: key,
    Authorization: `Bearer ${key}`,
  };

  let authHealth: SupabasePingResult["authHealth"] = { ok: false };
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: authHeaders,
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.text();
    authHealth = {
      ok: res.ok,
      status: res.status,
      body: body.slice(0, 200),
      ...(res.ok ? {} : { error: `HTTP ${res.status}` }),
    };
  } catch (e) {
    authHealth = {
      ok: false,
      error: e instanceof Error ? e.message : String(e),
    };
  }

  let restProbe: SupabasePingResult["restProbe"];
  if (authHealth.ok) {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await supabase.from("users").select("id").limit(1);
    restProbe = error
      ? { ok: false, error: error.message }
      : { ok: true };
  }

  const ok = Boolean(authHealth.ok && restProbe?.ok);

  return {
    ok,
    url,
    env: { ok: true, urlSource, keySource },
    authHealth,
    restProbe,
  };
}

export function formatPingResult(result: SupabasePingResult): string {
  const lines: string[] = ["[supabase-ping]"];

  if (result.env.ok) {
    lines.push(`  env: ok (${result.env.urlSource}, ${result.env.keySource})`);
    lines.push(`  url: ${result.url}`);
  } else {
    lines.push(`  env: FAIL — ${result.env.error}`);
  }

  if (result.authHealth.ok) {
    lines.push(`  auth: ok (${result.authHealth.status})`);
  } else {
    lines.push(
      `  auth: FAIL — ${result.authHealth.error ?? `HTTP ${result.authHealth.status}`}${result.authHealth.body ? ` (${result.authHealth.body})` : ""}`,
    );
  }

  if (result.restProbe) {
    if (result.restProbe.ok) {
      lines.push("  rest: ok (users probe, service key)");
    } else {
      lines.push(`  rest: FAIL — ${result.restProbe.error}`);
    }
  }

  lines.push(
    result.ok
      ? "  → Supabase reachable (server secret key)"
      : "  → Supabase check failed",
  );
  return lines.join("\n");
}