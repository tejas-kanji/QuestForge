// Runs before pages. Today it only refreshes the Supabase Auth cookie.
//
// TODO(you): when custom sessions exist, branch on the path:
//   no qf_session cookie        -> allow /login and /signup, else redirect /login
//   session, not is_authorized  -> allow /waiting only
//   session, is_authorized      -> allow app routes; /login redirects away
//   role is not admin           -> block /users (the admin approval page)
// Keep the check cheap. requireAuthorized() in layouts is the backstop.
// getSessionUser() in lib/auth/session.ts is the lookup.

import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
