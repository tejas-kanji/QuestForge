import "server-only";

import { requireAuthorized } from "@/lib/auth/require-auth";
import { createClient } from "@/lib/supabase/server";
import {
  isQuestStatus,
  isQuestStepType,
  type Quest,
  type QuestStep,
} from "./types";

type QuestStepRow = {
  id: string;
  position: number;
  type: string;
  content: string;
  points: number;
  completed_at: string | null;
};

type QuestRow = {
  id: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  status: string;
  parent_quest_id: string | null;
  start_date: string | null;
  end_date: string | null;
  quest_steps: QuestStepRow[] | QuestStepRow | null;
};

function normalizeStepRows(raw: QuestRow["quest_steps"]): QuestStepRow[] {
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

function toQuestStep(row: QuestStepRow): QuestStep {
  return {
    id: row.id,
    position: row.position,
    type: isQuestStepType(row.type) ? row.type : "text",
    content: row.content,
    points: row.points,
    completed_at: row.completed_at,
  };
}

function toQuest(row: QuestRow): Quest {
  const steps = normalizeStepRows(row.quest_steps)
    .map(toQuestStep)
    .sort((a, b) => a.position - b.position);
  const total_points = steps.reduce((sum, step) => sum + step.points, 0);
  const earned_points = steps.reduce((sum, step) => sum + (step.completed_at ? step.points : 0), 0);

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    tags: row.tags ?? [],
    start_date: row.start_date,
    end_date: row.end_date,
    status: isQuestStatus(row.status) ? row.status : "pending",
    type: row.parent_quest_id ? "subquest" : "main",
    steps,
    total_points,
    earned_points
  };
}

/** Quests for the signed-in user with nested `quest_steps`, newest quest first. */
export async function getQuestLists(): Promise<Quest[]> {
  const user = await requireAuthorized();
  const supabase = createClient();

  const { data, error } = await supabase
    .from("quests")
    .select(
      `id, title, description, tags, status, parent_quest_id, start_date, end_date,
       quest_steps ( id, position, type, content, points, completed_at )`,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("position", { foreignTable: "quest_steps", ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as QuestRow[]).map(toQuest);
}
