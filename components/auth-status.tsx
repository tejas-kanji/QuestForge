import Link from "next/link";
import { signOut } from "@/app/(auth)/login/actions";
import { createClient } from "@/lib/supabase/server";

export async function AuthStatus() {
  let userEmail: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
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

  if (!userEmail) {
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
    <div className="flex items-center gap-3">
      <span className="hidden max-w-[12rem] truncate text-sm text-muted sm:inline">
        {userEmail}
      </span>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-full border border-accent/45 bg-surface px-3 py-1 text-sm hover:border-accent"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
