export const QUEST_STATUSES = [
  "pending",
  "in_progress",
  "in_review",
  "completed",
  "archived",
] as const;

export type QuestStatus = (typeof QUEST_STATUSES)[number];

const QUEST_STATUS_SET: ReadonlySet<string> = new Set(QUEST_STATUSES);

export function isQuestStatus(value: string): value is QuestStatus {
  return QUEST_STATUS_SET.has(value);
}

export type QuestType = "main" | "subquest";

export type Quest = {
  id: string;
  title: string;
  description: string | null;
  tags: string[];
  start_date: string | null;
  end_date: string | null;
  status: QuestStatus;
  type: QuestType;
};
