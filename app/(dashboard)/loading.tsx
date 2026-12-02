export default function HomeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="h-10 w-48 animate-pulse rounded-lg bg-surface" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {["a", "b", "c"].map((key) => (
          <div
            key={key}
            className="h-36 animate-pulse rounded-xl border border-accent/20 bg-surface"
          />
        ))}
      </div>
    </main>
  );
}
