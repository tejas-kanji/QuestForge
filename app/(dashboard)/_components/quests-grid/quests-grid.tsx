import { getQuestLists } from "@/lib/data/quests/lists";
import { QuestCard } from "./quest-card";

export function QuestsGridFallback() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {["a", "b", "c"].map((key) => (
        <div
          key={key}
          className="h-36 animate-pulse rounded-xl border border-accent/20 bg-surface"
        />
      ))}
    </div>
  );
}

export async function QuestsGrid() {
  const quests = await getQuestLists();

  if (quests.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-accent/50 bg-surface px-6 py-14 text-center">
        <h2 className="text-xl font-semibold">No quests yet</h2>
        <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
          Nothing is on the board for this account.
        </p>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {quests.map((quest) => (
        <QuestCard key={quest.id} quest={quest} />
      ))}
    </div>
  );
}
