import "server-only";

import { requireAuthorized } from "@/lib/auth/require-auth";
import { createClient } from "@/lib/supabase/server";
import { isQuestStatus, type Quest } from "./types";

type QuestRow = {
  id: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  status: string;
  parent_quest_id: string | null;
  start_date: string | null;
  end_date: string | null;
};

function toQuest(row: QuestRow): Quest {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    tags: row.tags ?? [],
    start_date: row.start_date,
    end_date: row.end_date,
    status: isQuestStatus(row.status) ? row.status : "pending",
    type: row.parent_quest_id ? "subquest" : "main",
  };
}

/** Quests owned by the signed-in user, newest first. */
export async function getQuestLists(): Promise<Quest[]> {
  const user = await requireAuthorized();
  const supabase = createClient();

  const { data, error } = await supabase
    .from("quests")
    .select(
      "id, title, description, tags, status, parent_quest_id, start_date, end_date",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as QuestRow[]).map(toQuest);
}
