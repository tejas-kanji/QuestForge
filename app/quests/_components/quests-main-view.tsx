"use client";

import { Check, Swords } from "lucide-react";
import { useQuestsStore } from "../use-quests-store";

function EmptyQuestView() {
  return (
    <div
      className="flex h-full items-center justify-center"
      role="img"
      aria-label="No quest selected"
    >
      <div className="relative grid size-40 place-items-center">
        <span className="absolute size-40 rounded-full border border-dashed border-accent/40" />
        <span className="absolute size-28 rounded-full border border-accent/50" />
        <span className="grid size-16 place-items-center rounded-2xl border border-accent/60 bg-surface">
          <Swords className="size-7 text-accent" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

export default function QuestsMainView() {
  const activeQuest = useQuestsStore((state) => state.activeQuest);

  return (
    <div className="h-full w-full bg-background p-6 md:col-span-5 lg:col-span-7">
      {activeQuest ? (
        <section className="flex max-w-2xl flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {activeQuest.title}
            </h1>
            {activeQuest.description ? (
              <p className="text-sm leading-6 text-muted">
                {activeQuest.description}
              </p>
            ) : null}
            <p className="text-xs text-muted">
              {activeQuest.steps.length} steps · {activeQuest.earned_points}/
              {activeQuest.total_points} pts
            </p>
          </header>
          {activeQuest.steps.length > 0 ? (
            <ol className="flex flex-col gap-2">
              {activeQuest.steps.map((step) => {
                const done = step.completed_at !== null;
                return (
                  <li
                    key={step.id}
                    className="flex items-start gap-3 rounded-lg border border-accent/35 bg-surface px-3 py-2.5"
                  >
                    <span
                      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border ${
                        done
                          ? "border-accent bg-accent text-on-accent"
                          : "border-accent/40 bg-background"
                      }`}
                      aria-hidden="true"
                    >
                      {done ? (
                        <Check className="size-3" strokeWidth={3} />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <p
                        className={`text-sm leading-6 ${
                          done ? "text-muted line-through" : "text-foreground"
                        }`}
                      >
                        {step.content}
                      </p>
                      {step.points > 0 ? (
                        <p className="text-xs text-muted">+{step.points} pts</p>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="rounded-lg border border-dashed border-accent/40 px-4 py-8 text-center text-sm text-muted">
              No steps on this quest yet.
            </div>
          )}
        </section>
      ) : (
        <EmptyQuestView />
      )}
    </div>
  );
}
