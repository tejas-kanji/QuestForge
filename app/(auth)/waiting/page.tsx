import { Suspense } from "react";
import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";
import { WaitingContent } from "@/app/(auth)/waiting/waiting-content";

export default function WaitingPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader showLogout />
      <Suspense
        fallback={
          <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-6 py-12">
            <div className="h-8 w-56 animate-pulse rounded-lg bg-surface" />
            <div className="h-16 w-full animate-pulse rounded-lg bg-surface" />
          </main>
        }
      >
        <WaitingContent />
      </Suspense>
    </div>
  );
}