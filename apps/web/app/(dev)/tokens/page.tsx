import { notFound } from "next/navigation";

// Dev-only swatch page: renders every semantic token so the theme can be checked by eye.
// Returns 404 in production builds so it never ships in the static export.

const surfaces = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-raised", "bg-surface-raised"],
  ["surface-disabled", "bg-surface-disabled"],
  ["border", "bg-border"],
  ["track", "bg-track"],
  ["track-strong", "bg-track-strong"],
  ["backdrop", "bg-backdrop"],
] as const;

const texts = [
  ["text", "text-text"],
  ["text-secondary", "text-text-secondary"],
  ["text-muted", "text-text-muted"],
  ["text-faint", "text-text-faint"],
] as const;

const accents = [
  ["accent", "bg-accent"],
  ["accent-hover", "bg-accent-hover"],
  ["accent-pressed", "bg-accent-pressed"],
  ["accent-dim", "bg-accent-dim"],
  ["info", "bg-info"],
  ["info-hover", "bg-info-hover"],
  ["success", "bg-success"],
  ["warning", "bg-warning"],
  ["danger", "bg-danger"],
  ["urgent", "bg-urgent"],
  ["success-surface", "bg-success-surface"],
  ["warning-surface", "bg-warning-surface"],
  ["danger-surface", "bg-danger-surface"],
  ["urgent-surface", "bg-urgent-surface"],
  ["urgent-border", "bg-urgent-border"],
  ["urgent-text", "bg-urgent-text"],
  ["focus-ring", "bg-focus-ring"],
  ["focus-halo", "bg-focus-halo"],
] as const;

const lanes = [
  ["lane-timed", "bg-lane-timed"],
  ["lane-quick", "bg-lane-quick"],
  ["lane-main", "bg-lane-main"],
  ["lane-side", "bg-lane-side"],
] as const;

const meters = [
  ["load-neural", "bg-load-neural"],
  ["load-physical", "bg-load-physical"],
  ["meter-done", "bg-meter-done"],
  ["meter-queued", "bg-meter-queued"],
  ["meter-over", "bg-meter-over"],
  ["buffer-over", "bg-buffer-over"],
  ["buffer-comfortable", "bg-buffer-comfortable"],
  ["buffer-snug", "bg-buffer-snug"],
  ["buffer-little", "bg-buffer-little"],
  ["heat-0", "bg-heat-0"],
  ["heat-1", "bg-heat-1"],
  ["heat-2", "bg-heat-2"],
  ["heat-3", "bg-heat-3"],
  ["heat-4", "bg-heat-4"],
] as const;

function Swatches({
  title,
  items,
}: {
  title: string;
  items: readonly (readonly [string, string])[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-base font-bold uppercase tracking-section text-text">
        {title}
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
        {items.map(([name, cls]) => (
          <li key={name} className="flex flex-col gap-1">
            <div className={`${cls} h-12 border border-border`} />
            <span className="font-mono text-xs uppercase text-text-muted">
              {name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function TokensPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-4 py-6 sm:px-7.5">
      <header className="flex flex-col gap-1">
        <span className="font-mono text-sm uppercase tracking-label text-text-muted">
          {"// DEV.TOKENS"}
        </span>
        <h1 className="font-display text-4xl font-bold uppercase tracking-title">
          Token <span className="text-accent">check</span>
        </h1>
      </header>

      <Swatches title="Surfaces" items={surfaces} />
      <Swatches title="Status and accent" items={accents} />
      <Swatches title="Lanes" items={lanes} />
      <Swatches title="Meters, buffer, heatmap" items={meters} />

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-base font-bold uppercase tracking-section">
          Text
        </h2>
        {texts.map(([name, cls]) => (
          <p key={name} className={`${cls} bg-surface px-4 py-2`}>
            {name}: Quest titles and descriptions stay plain and readable.
          </p>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-base font-bold uppercase tracking-section">
          Fonts and sizes
        </h2>
        <p className="font-display text-4xl font-bold uppercase tracking-title">
          h1 Chakra Petch 40
        </p>
        <p className="font-display text-lg font-semibold uppercase tracking-card">
          h3 card title 17
        </p>
        <p className="font-display text-base">Body Chakra Petch 15</p>
        <p className="font-mono text-sm uppercase tracking-label">
          System line Share Tech Mono 13
        </p>
        <p className="font-mono text-xs uppercase">
          Q-033 · 5M · +15XP (mono 12)
        </p>
        <p className="font-mono text-2xs uppercase">NEURAL 4/5 (mono 11)</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-base font-bold uppercase tracking-section">
          Utilities
        </h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
          <div className="cut-xs bg-surface-raised p-4 font-mono text-xs uppercase">
            cut-xs
          </div>
          <div className="cut-sm bg-accent p-4 font-mono text-xs uppercase text-accent-fg">
            cut-sm
          </div>
          <div className="cut-card bg-surface p-4 font-mono text-xs uppercase">
            cut-card
          </div>
          <div className="cut-lg bg-urgent-surface p-4 font-mono text-xs uppercase text-urgent-text">
            cut-lg
          </div>
          <button
            type="button"
            className="cut-sm focus-ring-cut bg-surface-raised p-4 font-mono text-xs uppercase"
          >
            focus-ring-cut (tab here)
          </button>
          <button
            type="button"
            className="focus-ring border border-border bg-surface p-4 font-mono text-xs uppercase"
          >
            focus-ring (tab here)
          </button>
          <button
            type="button"
            className="cut-sm focus-ring-on-fill bg-accent p-4 font-mono text-xs uppercase text-accent-fg"
          >
            focus-ring-on-fill (tab here)
          </button>
          <div className="glow-accent border border-accent bg-surface p-4 font-mono text-xs uppercase">
            glow-accent
          </div>
          <div className="pulse-skeleton cut-card bg-surface-raised p-4 font-mono text-xs uppercase">
            pulse-skeleton
          </div>
        </div>
        <div className="bg-grid border border-border p-8 font-mono text-xs uppercase">
          bg-grid (40px)
        </div>
      </section>
    </main>
  );
}
