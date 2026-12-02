import { hashTokenAsync } from "@/lib/auth/hash-token-edge";
import { SESSION_COOKIE } from "@/lib/auth/session-constants";
import {
  lookupSessionByTokenHash,
  type SessionRecord,
} from "@/lib/auth/session-db";
import type { NextRequest } from "next/server";

export async function getSessionFromRequest(
  request: NextRequest,
): Promise<SessionRecord | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = await hashTokenAsync(token);
  return lookupSessionByTokenHash(tokenHash);
}