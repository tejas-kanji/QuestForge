import type { ReactNode } from "react";

// Layout for login, signup and pending: a centered panel, no side rail (structure §3.1).
// TODO: use the cut-panel component from components/ui once it exists (F02b).
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      {children}
    </main>
  );
}
