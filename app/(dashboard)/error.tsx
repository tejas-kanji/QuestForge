"use client";

export default function HomeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Quests could not be loaded
      </h1>
      <p className="max-w-xl text-sm leading-6 text-muted">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="w-fit rounded-full border border-accent/45 bg-surface px-4 py-2 text-sm hover:border-accent"
      >
        Try again
      </button>
    </main>
  );
}
