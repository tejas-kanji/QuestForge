import { ScrollText, Sparkles, Swords, Timer } from "lucide-react";
import { AuthStatus } from "@/components/auth-status";

const steps = [
  {
    icon: Swords,
    title: "Quests",
    text: "A workout, a side project, or a study plan becomes a quest with sub-quests.",
  },
  {
    icon: Timer,
    title: "A log",
    text: "Each quest records when it starts, when it finishes, and how long it took.",
  },
  {
    icon: Sparkles,
    title: "XP",
    text: "Finishing a quest earns XP. Every 1,000 XP is a level.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b border-accent/40 bg-surface px-6 py-4">
        <div className="flex items-center gap-2">
          <Swords className="size-5 text-accent" aria-hidden="true" />
          <span className="font-semibold tracking-tight">QuestForge</span>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted">Level 1 · 0 XP</p>
          <AuthStatus />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">Your quests</h1>
          <p className="max-w-xl text-lg leading-8 text-muted">
            QuestForge turns real goals into RPG quests. Break a goal into
            sub-quests, tick them off, and earn XP.
          </p>
        </div>
        <section className="rounded-2xl border border-dashed border-accent/50 bg-surface px-6 py-14 text-center">
          <ScrollText
            className="mx-auto size-8 text-accent"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-semibold">No quests yet</h2>
          <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
            Nothing is on the board. The first quest will show up here once
            creating quests is wired up.
          </p>
        </section>
        <ul className="grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.title}
              className="rounded-xl border border-accent/35 bg-surface px-4 py-5"
            >
              <step.icon className="size-5 text-accent" aria-hidden="true" />
              <h2 className="mt-3 font-medium">{step.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{step.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
