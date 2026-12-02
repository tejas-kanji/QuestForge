import { Suspense, type ReactNode } from "react";
import { requireAuthorized } from "@/lib/auth/require-auth";

export default function SignedInLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthorizedGate>{children}</AuthorizedGate>
    </Suspense>
  );
}

async function AuthorizedGate({ children }: { children: ReactNode }) {
  await requireAuthorized();
  return children;
}