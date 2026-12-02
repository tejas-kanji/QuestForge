import { type ReactNode, Suspense } from "react";
import { AuthStatus } from "@/components/auth-status";
import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";
import { requireAuthorized } from "@/lib/auth/require-auth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

async function DashboardShell({ children }: { children: ReactNode }) {
  await requireAuthorized();

  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader showLogout>
        <p className="text-sm text-muted">Level 1 · 0 XP</p>
        <Suspense
          fallback={
            <span className="hidden text-sm text-muted sm:inline">…</span>
          }
        >
          <AuthStatus />
        </Suspense>
      </QuestForgeHeader>
      {children}
    </div>
  );
}
