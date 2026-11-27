// Route: /signup
// Same shell as /login. The form writes through useSignupStore.

import { Swords } from "lucide-react";
import Link from "next/link";
import { SignupForm } from "@/app/(auth)/signup/signup-form";

export default function SignupPage() {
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
        <SignupForm />
      </main>
    </div>
  );
}
