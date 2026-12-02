"use client";

import { Check, Palette } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export const themes = [
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    description: "Neon black & gold",
    swatch: ["#000000", "#0a0a0a", "#ffe14a"],
  },
  {
    id: "crimson-desert",
    label: "Crimson Desert",
    description: "Night camp & ember",
    swatch: ["#0a0e16", "#152238", "#c4364a"],
  },
  {
    id: "jade-guild",
    label: "Jade Guild",
    description: "Stone hall & jade",
    swatch: ["#eef3ea", "#f7faf4", "#1f7a4d"],
  },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

const STORAGE_KEY = "questforge-theme";
const DEFAULT_THEME: ThemeId = "jade-guild";

function isThemeId(value: string | null): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

function applyTheme(next: ThemeId) {
  document.documentElement.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const next = isThemeId(saved) ? saved : DEFAULT_THEME;
    applyTheme(next);
    setTheme(next);
  }, []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: ThemeId) {
    applyTheme(next);
    setTheme(next);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        title="Change theme"
        onClick={() => setOpen((value) => !value)}
        className="flex size-9 items-center justify-center rounded-full border border-accent/45 bg-surface text-foreground transition-colors hover:border-accent hover:bg-background"
      >
        <Palette className="size-4 text-accent" aria-hidden="true" />
        <span className="sr-only">Theme</span>
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose theme"
          className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,18rem)] origin-top-right rounded-2xl border border-accent/35 bg-surface/95 p-3 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.45)] backdrop-blur-md"
        >
          <p className="px-1 pb-2 text-xs font-medium tracking-wide text-muted uppercase">
            Appearance
          </p>
          <ul className="flex flex-col gap-1.5">
            {themes.map((item) => {
              const selected = item.id === theme;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => choose(item.id)}
                    className={
                      selected
                        ? "flex w-full items-center gap-3 rounded-xl border border-accent bg-accent/10 px-3 py-2.5 text-left transition-colors"
                        : "flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-accent/30 hover:bg-background"
                    }
                  >
                    <span className="flex gap-0.5 overflow-hidden rounded-md border border-foreground/10 shadow-sm">
                      {item.swatch.map((color) => (
                        <span
                          key={color}
                          className="size-6"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-tight">
                        {item.label}
                      </span>
                      <span className="block text-xs text-muted">
                        {item.description}
                      </span>
                    </span>
                    {selected ? (
                      <Check
                        className="size-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}