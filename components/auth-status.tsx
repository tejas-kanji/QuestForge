import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";

export async function AuthStatus() {
  let userLabel: string | null = null;

  try {
    const user = await getSessionUser();
    userLabel = user?.email ?? user?.username ?? null;
  } catch {
    return (
      <Link
        href="/login"
        className="text-sm text-muted underline-offset-4 hover:underline"
      >
        Sign in
      </Link>
    );
  }

  if (!userLabel) {
    return (
      <Link
        href="/login"
        className="rounded-full border border-accent/45 bg-surface px-3 py-1 text-sm hover:border-accent"
      >
        Sign in
      </Link>
    );
  }

  return (
    <span className="hidden max-w-[12rem] truncate text-sm text-muted sm:inline">
      {userLabel}
    </span>
  );
}