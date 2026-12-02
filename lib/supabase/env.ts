const URL_ENV_NAMES = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"] as const;

const SECRET_ENV_NAMES = [
  "SUPABASE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

function readFirstEnv(names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return undefined;
}

export function getSupabaseUrl(): string | undefined {
  return readFirstEnv(URL_ENV_NAMES);
}

export function getSupabaseSecretKey(): string | undefined {
  return readFirstEnv(SECRET_ENV_NAMES);
}

/** Server-only Supabase project URL + secret (service) key. */
export function getSupabaseEnv() {
  const url = getSupabaseUrl();
  const key = getSupabaseSecretKey();
  if (!url || !key) {
    throw new Error(
      `Missing Supabase server env. Set ${URL_ENV_NAMES.join(" or ")} and ${SECRET_ENV_NAMES.join(" or ")}.`,
    );
  }
  return { url, key };
}

export function resolveSupabaseEnvNames(): { url: string; secret: string } {
  const url =
    URL_ENV_NAMES.find((name) => process.env[name]?.trim()) ?? "SUPABASE_URL";
  const secret =
    SECRET_ENV_NAMES.find((name) => process.env[name]?.trim()) ??
    "SUPABASE_SECRET_KEY";
  return { url, secret };
}