import { type NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session-lookup-edge";

const AUTH_PATHS = new Set(["/login", "/signup"]);
const WAITING_PATH = "/waiting";
const ADMIN_PREFIX = "/users";

function isAuthApi(pathname: string): boolean {
  return pathname.startsWith("/auth/");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAuthApi(pathname) || pathname === "/terms" || pathname === "/privacy") {
    return NextResponse.next();
  }

  const session = await getSessionFromRequest(request);
  const authorized = Boolean(session?.users.is_authorized);

  if (!session) {
    if (AUTH_PATHS.has(pathname)) {
      return NextResponse.next();
    }
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (!authorized) {
    if (pathname === WAITING_PATH) {
      return NextResponse.next();
    }
    if (AUTH_PATHS.has(pathname)) {
      return NextResponse.redirect(new URL(WAITING_PATH, request.url));
    }
    return NextResponse.redirect(new URL(WAITING_PATH, request.url));
  }

  if (AUTH_PATHS.has(pathname) || pathname === WAITING_PATH) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith(ADMIN_PREFIX) && session.users.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
