"use client";

import Link from "next/link";
import { useSignupStore } from "@/app/(auth)/signup/use-signup-store";

export function SignupForm() {
  const username = useSignupStore((s) => s.username);
  const password = useSignupStore((s) => s.password);
  const confirmPassword = useSignupStore((s) => s.confirmPassword);
  const error = useSignupStore((s) => s.error);
  const isSubmitting = useSignupStore((s) => s.isSubmitting);
  const setUsername = useSignupStore((s) => s.setUsername);
  const setPassword = useSignupStore((s) => s.setPassword);
  const setConfirmPassword = useSignupStore((s) => s.setConfirmPassword);
  const submit = useSignupStore((s) => s.submit);

  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign up</h1>
        <p className="text-sm text-muted">
          Create a username and password. An admin still has to approve the
          account.
        </p>
      </div>

      {error ? (
        <p
          className="rounded-lg border border-accent/40 bg-surface px-3 py-2 text-sm text-foreground"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (isSubmitting) return; // Prevent multiple submissions
          void submit();
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Username</span>
          <input
            name="signup-username"
            type="text"
            autoComplete="username"
            minLength={5}
            maxLength={24}
            disabled={isSubmitting}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Password</span>
          <input
            name="signup-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={24}
            required
            disabled={isSubmitting}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Confirm password</span>
          <input
            name="signup-confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={24}
            required
            disabled={isSubmitting}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg border border-accent bg-accent px-4 py-2.5 text-sm font-medium text-on-accent disabled:opacity-60"
        >
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
        <p className="text-sm text-muted">
          By creating an account, you agree to our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </form>
    </div>
  );
}
