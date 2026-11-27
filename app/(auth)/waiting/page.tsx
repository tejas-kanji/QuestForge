/**
 * Route: /waiting
 *
 * TODO(you):
 *   - Allow a valid session whose is_authorized is false.
 *   - Redirect to /login when there is no session.
 *   - Redirect into the app when is_authorized becomes true.
 *   - Show the email and a line that an admin has to approve the account.
 *   - No quest data on this page.
 */

export default function WaitingPage() {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-3 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Waiting for approval
      </h1>
      <p className="text-sm text-muted">
        Stub. A signed-in user with is_authorized = false should land here and
        nowhere else in the app.
      </p>
    </main>
  );
}
