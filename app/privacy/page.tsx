import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">
          Privacy Policy
        </h1>
        <p className="leading-7 text-muted">
          QuestForge stores only what it needs to sign you in and show your
          quests. It does not sell that data.
        </p>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">What is stored</h2>
          <p className="leading-7 text-muted">
            Your username, an optional email, a password hash, and the quests on
            your account. The password itself is never stored.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">Session cookie</h2>
          <p className="leading-7 text-muted">
            Signing in sets an httpOnly cookie named qf_session. The cookie
            holds a random secret. The database stores only a hash of that
            secret, plus when the session expires.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">Who can see it</h2>
          <p className="leading-7 text-muted">
            Quest reads are scoped to the signed-in account. Signing out revokes
            that session. This notice describes the app as it works today.
          </p>
        </section>
      </main>
    </div>
  );
}
