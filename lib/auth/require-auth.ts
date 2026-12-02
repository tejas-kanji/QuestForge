import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";

export async function requireSession(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAuthorized(): Promise<SessionUser> {
  const user = await requireSession();
  if (!user.isAuthorized) {
    redirect("/waiting");
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuthorized();
  if (user.role !== "admin") {
    redirect("/");
  }
  return user;
}