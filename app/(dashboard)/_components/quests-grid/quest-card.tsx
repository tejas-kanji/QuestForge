import Link from "next/link";
import type { Quest, QuestStatus } from "@/lib/data/quests/types";

export type QuestCardProps = {
  quest: Quest;
};

const STATUS_LABEL: Record<QuestStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  in_review: "In review",
  completed: "Completed",
  archived: "Archived",
};

export function QuestCard({ quest }: QuestCardProps) {
  const completedSteps = quest.steps.filter(
    (step) => step.completed_at !== null,
  ).length;

  return (
    <Link
      href={`/quests?quest=${quest.id}`}
      className="flex flex-col gap-3 rounded-xl border border-accent/35 bg-surface px-4 py-5 transition-colors hover:border-accent hover:bg-surface/90"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-medium leading-6">{quest.title}</h2>
        <span className="shrink-0 rounded-full border border-accent/40 px-2 py-0.5 text-xs text-muted">
          {quest.type === "subquest" ? "Subquest" : "Main"} ·{" "}
          {STATUS_LABEL[quest.status]}
        </span>
      </div>
      {quest.description ? (
        <p className="line-clamp-3 text-sm leading-6 text-muted">
          {quest.description}
        </p>
      ) : null}
      <p className="text-xs text-muted">
        {quest.steps.length > 0
          ? `${completedSteps}/${quest.steps.length} steps · ${quest.earned_points}/${quest.total_points} pts`
          : `${quest.earned_points}/${quest.total_points} pts`}
      </p>
      {quest.tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {quest.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-background px-2 py-0.5 text-xs text-muted"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </Link>
  );
}
