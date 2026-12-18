import { en } from "@/copy/en";

// Route: /signup
// TODO(F04): build the signup form. Plan:
//   - client component in app/(auth)/signup/_components/signup-form.tsx ("use client")
//   - fields: username (lowercase a-z 0-9 _, 3-30), display name, password, timezone
//     (default Intl.DateTimeFormat().resolvedOptions().timeZone); zod mirrors the API limits for instant feedback,
//     but the API stays the source of truth
//   - submit: POST /v1/auth/register
//   - on 201 -> redirect to /pending (new users must wait for admin approval);
//     409 username_taken / 400 validation_failed -> show field errors
//   - link to /login
export default function SignupPage() {
  return (
    <section className="w-full max-w-sm">
      <h1 className="font-display text-2xl font-bold uppercase tracking-title text-text">
        {en.auth.signup.title}
      </h1>
      {/* TODO: <SignupForm /> */}
    </section>
  );
}
