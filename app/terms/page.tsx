import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";

export default function TermsPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">
          Terms of Service
        </h1>
        <p className="leading-7 text-muted">
          QuestForge is a personal planner. You use it to keep your own quests,
          and you are responsible for the account you create.
        </p>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">Your account</h2>
          <p className="leading-7 text-muted">
            Keep your password to yourself. An admin has to approve a new
            account before it can open the quest board. A disabled account
            cannot sign in.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">Your quests</h2>
          <p className="leading-7 text-muted">
            Quests you add belong to your account. Do not put anything in a
            quest that you are not willing to store in this app.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-medium">The service</h2>
          <p className="leading-7 text-muted">
            The app can change or be unavailable. These terms are a short notice
            for this project, not a contract drafted by a lawyer.
          </p>
        </section>
      </main>
    </div>
  );
}
