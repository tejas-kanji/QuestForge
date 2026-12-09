"use client";

import { useQuestsStore } from "../use-quests-store";
import QuestsSidebarQuestTile from "./quests-sidebar-quest-tile";

export default function QuestsSidebar() {
  const quests = useQuestsStore((state) => state.quests);
  const activeQuest = useQuestsStore((state) => state.activeQuest);
  const setActiveQuest = useQuestsStore((state) => state.setActiveQuest);

  return (
    <aside className="flex h-full w-full flex-col bg-accent p-2 md:col-span-2 lg:col-span-2">
      <ul className="flex flex-col justify-start gap-2">
        {quests.map((quest) => (
          <QuestsSidebarQuestTile
            key={quest.id}
            title={quest.title}
            total_points={quest.total_points}
            earned_points={quest.earned_points}
            isActive={quest.id === activeQuest?.id}
            onClick={() => setActiveQuest(quest)}
          />
        ))}
      </ul>
    </aside>
  );
}
