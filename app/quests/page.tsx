import { getQuestLists } from "@/lib/data/quests/lists";
import { QuestHydrator } from "./_components/quests-hydrator";
import QuestsMainView from "./_components/quests-main-view";
import QuestsSidebar from "./_components/quests-sidebar";

export default async function QuestsPage() {
  const quests = await getQuestLists();

  return (
    <main className="w-full h-full flex-1 grid md:grid-cols-7 lg:grid-cols-9">
      <QuestHydrator quests={quests} />
      <QuestsSidebar />
      <QuestsMainView />
    </main>
  );
}
