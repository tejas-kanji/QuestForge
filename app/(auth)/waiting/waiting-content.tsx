import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";

export async function WaitingContent() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.isAuthorized) {
    redirect("/");
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Waiting for approval
      </h1>
      <p className="text-sm text-muted">
        Signed in as{" "}
        <span className="font-medium text-foreground">{user.username}</span>.
        An admin must approve your account before you can use QuestForge.
      </p>
    </main>
  );
}