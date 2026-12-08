// =====================================================================
// sessions.service.ts
// Talks to the /api/sessions/* routes in pb_hooks/sessions.pb.js.
// The "sessions" collection itself is not readable by clients, so the
// session key of another device is never exposed.
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";
import { getSessionKey } from "@/auth/lib/session";

export interface UserSession {
  id: string;
  os: string;
  browser: string;
  ip: string;
  location: string;
  last_seen: string;
  created: string;
  is_current: boolean;
}

async function sessionRequest<T>(
  action: string,
  body: Record<string, unknown> = {},
): Promise<T> {
  return pb.send(`/api/sessions/${action}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  }) as Promise<T>;
}

// Registers the current browser as a session. Safe to call repeatedly.
export async function registerCurrentSession(): Promise<void> {
  if (!pb.authStore.isValid) return;

  await sessionRequest("register", { sessionKey: getSessionKey() });
}

export async function listSessions(): Promise<UserSession[]> {
  const result = await sessionRequest<{ items: UserSession[] }>("list");

  return Array.isArray(result?.items) ? result.items : [];
}

export async function revokeSession(
  sessionId: string,
): Promise<{ signedOutCurrent: boolean }> {
  return sessionRequest("revoke", { sessionId });
}

export async function revokeAllSessions(): Promise<{ signedOut: number }> {
  return sessionRequest("revoke-all");
}
