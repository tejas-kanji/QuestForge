"use client";

import { useEffect } from "react";
import type { Quest } from "@/lib/data/quests/types";
import { useQuestsStore } from "../use-quests-store";

type QuestHydratorProps = {
  quests: Quest[];
  /** From `/quests?quest=` — selects that quest after the server bundle loads. */
  activeQuestId: string | null;
};

export function QuestHydrator({ quests, activeQuestId }: QuestHydratorProps) {
  const setQuests = useQuestsStore((state) => state.setQuests);
  const setActiveQuest = useQuestsStore((state) => state.setActiveQuest);

  useEffect(() => {
    setQuests(quests);
  }, [quests, setQuests]);

  useEffect(() => {
    if (!activeQuestId) return;
    const match = quests.find((quest) => quest.id === activeQuestId);
    if (match) setActiveQuest(match);
  }, [activeQuestId, quests, setActiveQuest]);

  return null;
}
