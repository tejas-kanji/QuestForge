"use client";

import { useEffect, useState } from "react";

export const themes = [
  { id: "cyberpunk", label: "Cyberpunk" },
  { id: "crimson-desert", label: "Crimson Desert" },
  { id: "jade-guild", label: "Jade Guild" },
] as const;

type ThemeId = (typeof themes)[number]["id"];

const STORAGE_KEY = "questforge-theme";
const DEFAULT_THEME: ThemeId = "crimson-desert";

function isThemeId(value: string | null): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const next = isThemeId(saved) ? saved : DEFAULT_THEME;
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }, []);

  function choose(next: ThemeId) {
    document.documentElement.dataset.theme = next;
    localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {themes.map((item) => {
          const selected = item.id === theme;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(item.id)}
              className={
                selected
                  ? "rounded-full border border-accent bg-accent px-3 py-1.5 text-sm text-on-accent"
                  : "rounded-full border border-accent/45 bg-surface px-3 py-1.5 text-sm text-foreground"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
