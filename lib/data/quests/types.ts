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

export const QUEST_STEP_TYPES = ["text"] as const;

export type QuestStepType = (typeof QUEST_STEP_TYPES)[number];

const QUEST_STEP_TYPE_SET: ReadonlySet<string> = new Set(QUEST_STEP_TYPES);

export function isQuestStepType(value: string): value is QuestStepType {
  return QUEST_STEP_TYPE_SET.has(value);
}

/** One row from `quest_steps`, ordered by `position` on the parent quest. */
export type QuestStep = {
  id: string;
  position: number;
  type: QuestStepType;
  content: string;
  points: number;
  completed_at: string | null;
};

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
  /** Checklist steps loaded with the quest (server bundle). */
  steps: QuestStep[];
  /** Sum of `steps[].points`, computed when the quest is loaded. */
  total_points: number;
  /** Sum of `steps[].points` that have been completed, computed when the quest is loaded. */
  earned_points: number;
};
