"use client";

import Link from "next/link";
import { useLoginStore } from "@/app/(auth)/login/use-login-store";

export function LoginForm() {
  const loginUsername = useLoginStore((s) => s.username);
  const loginPassword = useLoginStore((s) => s.password);
  const loginError = useLoginStore((s) => s.error);
  const loginSubmitting = useLoginStore((s) => s.isSubmitting);
  const setLoginUsername = useLoginStore((s) => s.setUsername);
  const setLoginPassword = useLoginStore((s) => s.setPassword);
  const submitLogin = useLoginStore((s) => s.submit);

  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2 text-start">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submitLogin();
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Username</span>
          <input
            name="login-username"
            type="text"
            autoComplete="username"
            minLength={5}
            maxLength={24}
            required
            disabled={loginSubmitting}
            value={loginUsername}
            onChange={(event) => setLoginUsername(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Password</span>
          <input
            name="login-password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            maxLength={24}
            required
            disabled={loginSubmitting}
            value={loginPassword}
            onChange={(event) => setLoginPassword(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>

        {loginError ? (
          <p
            className="rounded-lg border border-accent/40 bg-surface px-3 py-2 text-sm text-foreground"
            role="alert"
          >
            {loginError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loginSubmitting}
          className="rounded-lg border border-accent bg-accent px-4 py-2.5 text-sm font-medium text-on-accent disabled:opacity-60"
        >
          {loginSubmitting ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-sm text-muted">
          By signing in, you agree to our <Link href="/terms" className="text-accent">Terms of Service</Link> and <Link href="/privacy" className="text-accent">Privacy Policy</Link>.
        </p>
      </form>
    </div>
  );
}
