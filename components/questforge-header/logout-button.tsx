import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/login/actions";

/**
 * Calls `signOut` → `deleteSession()`: revokes the row in `sessions` and clears `qf_session`.
 */
export function LogoutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        title="Sign out"
        className="flex size-9 items-center justify-center rounded-full border border-accent/45 bg-surface text-foreground transition-colors hover:border-accent hover:bg-background"
      >
        <LogOut className="size-4 text-accent" aria-hidden="true" />
        <span className="sr-only">Sign out</span>
      </button>
    </form>
  );
}