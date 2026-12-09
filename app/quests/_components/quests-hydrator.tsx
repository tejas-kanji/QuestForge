"use client";

import { useEffect } from "react";
import type { Quest } from "@/lib/data/quests/types";
import { useQuestsStore } from "../use-quests-store";

export function QuestHydrator({ quests }: { quests: Quest[] }) {
  const setQuests = useQuestsStore((state) => state.setQuests);

  useEffect(() => {
    setQuests(quests);
  }, [quests, setQuests]);

  return null;
}
