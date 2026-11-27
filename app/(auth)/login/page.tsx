// Route: /login
// Still the Supabase Auth form. Custom accounts live in public.users,
// which this page does not read yet.
//
// TODO(you):
//   - Point the form at the custom signIn in actions.ts (see the TODO there).
//   - Link to /signup once that page inserts users + profiles.
//   - Link is unnecessary for /waiting; sign-in redirects there when
//     is_authorized is false.

import { Swords } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "@/app/(auth)/login/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b border-accent/40 bg-surface px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <Swords className="size-5 text-accent" aria-hidden="true" />
          QuestForge
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-12">
        <LoginForm />
      </main>
    </div>
  );
}
