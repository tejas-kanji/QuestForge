import Link from "next/link";
import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-start justify-center gap-4 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="leading-7 text-muted">
          That address is not part of QuestForge.
        </p>
        <Link
          href="/"
          className="text-sm text-accent underline-offset-4 hover:underline"
        >
          Back home
        </Link>
      </main>
    </div>
  );
}
