import { Swords } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/questforge-header/logout-button";
import { ThemeSwitcher } from "@/components/theme-switcher";

type QuestForgeHeaderProps = {
  children?: ReactNode;
  /** When true, shows the icon logout control (revokes session via server action). */
  showLogout?: boolean;
};

export function QuestForgeHeader({
  children,
  showLogout = false,
}: QuestForgeHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-accent/40 bg-surface px-6 py-4 select-none">
      <Link
        href="/"
        className="flex items-center gap-2 font-semibold tracking-tight"
      >
        <Swords className="size-5 text-accent" aria-hidden="true" />
        QuestForge
      </Link>
      <div className="flex items-center gap-3">
        {children}
        {showLogout ? <LogoutButton /> : null}
        <ThemeSwitcher />
      </div>
    </header>
  );
}