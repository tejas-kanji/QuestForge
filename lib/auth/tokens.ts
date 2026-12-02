import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { SESSION_DAYS, SESSION_MS } from "@/lib/auth/session-constants";

export { SESSION_DAYS, SESSION_MS };

export function generateToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}