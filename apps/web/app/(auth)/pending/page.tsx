import { en } from "@/copy/en";

// Route: /pending (the waiting page). Shown after signup, and after a login that
// returns 403 pending_approval. Static: the user cannot do anything here yet.
// TODO(F04):
//   - link back to /login
//   - optional: a "check again" button that retries login, or polls GET /v1/me if a pending session exists
//   - mascot art / flavour text later (design spec)
export default function PendingPage() {
  return (
    <section className="w-full max-w-sm">
      <h1 className="font-display text-2xl font-bold uppercase tracking-title text-text">
        {en.auth.pending.title}
      </h1>
      <p className="mt-4 text-text">{en.auth.pending.body}</p>
    </section>
  );
}
