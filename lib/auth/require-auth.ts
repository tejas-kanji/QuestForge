/**
 * Gates. Use these from server components, server actions, and route handlers.
 * Middleware can do a cheap redirect; these functions are the real check.
 *
 * TODO(you): implement with getSessionUser().
 *   requireSession()     redirect("/login") when there is no session
 *   requireAuthorized()  session required, and isAuthorized, else redirect("/waiting")
 *   requireAdmin()       requireAuthorized() plus role === "admin", else redirect("/")
 *
 * disabled_at is already rejected inside getSessionUser(), so a disabled
 * account looks like a logged-out visitor.
 */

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
  // TODO(you): if (!user.isAuthorized) redirect("/waiting");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuthorized();
  // TODO(you): if (user.role !== "admin") redirect("/");
  return user;
}
