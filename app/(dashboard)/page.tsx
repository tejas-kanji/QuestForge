import { Sparkles, Swords, Timer } from "lucide-react";
import { Suspense } from "react";
import Link from "next/link";
import {
  QuestsGrid,
  QuestsGridFallback,
} from "@/app/(dashboard)/_components/quests-grid/quests-grid";

const steps = [
  {
    icon: Swords,
    title: "Quests",
    text: "A workout, a side project, or a study plan becomes a quest with sub-quests.",
    url: "/quests",
  },
  {
    icon: Timer,
    title: "A log",
    text: "Each quest records when it starts, when it finishes, and how long it took.",
    url: "/logs",
  },
  {
    icon: Sparkles,
    title: "Chat",
    text: "Chat with Ai to set up new quests or get help with your current ones.",
    url: "/chat",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Your quests</h1>
        <p className="max-w-xl text-lg leading-8 text-muted">
          QuestForge turns real goals into RPG quests. Break a goal into
          sub-quests, tick them off, and earn XP.
        </p>
      </div>
      <Suspense fallback={<QuestsGridFallback />}>
        <QuestsGrid />
      </Suspense>
      <ul className="grid gap-4 sm:grid-cols-3">
        {steps.map((step) => (
          <Link href={step.url} key={step.title}>
            <li
              key={step.title}
              className="rounded-xl border border-accent/35 bg-surface px-4 py-5"
            >
              <step.icon className="size-5 text-accent" aria-hidden="true" />
              <h2 className="mt-3 font-medium">{step.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{step.text}</p>
            </li>
          </Link>
        ))}
      </ul>
    </main>
  );
}
