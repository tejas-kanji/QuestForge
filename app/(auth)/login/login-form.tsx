"use client";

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
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted">
          Use the email and password you set up in Supabase Auth.
        </p>
      </div>

      {loginError ? (
        <p
          className="rounded-lg border border-accent/40 bg-surface px-3 py-2 text-sm text-foreground"
          role="alert"
        >
          {loginError}
        </p>
      ) : null}

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submitLogin();
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Email</span>
          <input
            name="login-username"
            type="text"
            autoComplete="username"
            minLength={5}
            maxLength={24}
            required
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
            value={loginPassword}
            onChange={(event) => setLoginPassword(event.target.value)}
            className="rounded-lg border border-accent/35 bg-background px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={loginSubmitting}
          className="rounded-lg border border-accent bg-accent px-4 py-2.5 text-sm font-medium text-on-accent disabled:opacity-60"
        >
          {loginSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
