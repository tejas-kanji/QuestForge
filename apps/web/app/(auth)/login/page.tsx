import { en } from "@/copy/en";

// Route: /login
// TODO(F04): build the login form. Plan:
//   - client component in app/(auth)/login/_components/login-form.tsx ("use client")
//   - react-hook-form + zod for the fields only (username, password); API types come from lib/api/schema.d.ts
//   - submit with openapi-fetch: POST /v1/auth/login (lib/api/client.ts, F03)
//   - on 200 -> redirect to /board; 401 invalid_credentials -> show error; 403 pending_approval -> redirect to /pending;
//     429 -> show "try again in N seconds"
//   - link to /signup
//   - every string from copy/en.ts (en.auth.login.*), colours and fonts from tokens only
export default function LoginPage() {
  return (
    <section className="w-full max-w-sm">
      <h1 className="font-display text-2xl font-bold uppercase tracking-title text-text">
        {en.auth.login.title}
      </h1>
      {/* TODO: <LoginForm /> */}
    </section>
  );
}
