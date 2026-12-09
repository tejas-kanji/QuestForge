import { getQuestLists } from "@/lib/data/quests/lists";
import { QuestHydrator } from "./_components/quests-hydrator";
import QuestsMainView from "./_components/quests-main-view";
import QuestsSidebar from "./_components/quests-sidebar";

type QuestsPageProps = {
  searchParams: Promise<{ quest?: string }>;
};

export default async function QuestsPage({ searchParams }: QuestsPageProps) {
  const { quest: activeQuestId } = await searchParams;
  const quests = await getQuestLists();

  return (
    <main className="grid h-full w-full flex-1 md:grid-cols-7 lg:grid-cols-9">
      <QuestHydrator
        quests={quests}
        activeQuestId={activeQuestId?.trim() || null}
      />
      <QuestsSidebar />
      <QuestsMainView />
    </main>
  );
}
