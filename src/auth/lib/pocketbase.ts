// =====================================================================
// pocketbase.ts
// Creates the ONE PocketBase client used by the whole app and decides
// how the login is stored in the browser.
//
// Two cookies are used:
//   silo_token -> only the login token (a signed string from the server)
//   silo_user  -> a copy of the user data, used only to show the page
//                 quickly and to DETECT tampering
//
// IMPORTANT: both cookies can be edited by the user. That is why the
// server is always asked for the real data (see validateSession in
// auth.service.ts). If the cookie differs from the server, the user is
// logged out.
// =====================================================================
import PocketBase, { BaseAuthStore, type RecordModel } from "pocketbase";
import { mapUser, type PBAccount } from "./mapUser";
import type { AuthUser } from "../types/auth";

const TOKEN_COOKIE = "silo_token";
const USER_COOKIE = "silo_user";
// Old cookie from the previous version (it held token + all user data)
const LEGACY_COOKIE = "pb_auth";

// BaseAuthStore keeps the login only in memory.
// The default store would ALSO copy everything into localStorage,
// which is exactly what we do not want.
export const pb = new PocketBase(
  import.meta.env.VITE_PB_URL || "http://127.0.0.1:8090",
  new BaseAuthStore(),
);

// Do not cancel a running request when a new identical one starts
pb.autoCancellation(false);

// ---------------------------------------------------------------------
// Small cookie helpers
// ---------------------------------------------------------------------

// Read one cookie value ("" if it does not exist)
function readCookie(name: string): string {
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : "";
}

// Write one cookie that lives until "expiresAt" (milliseconds)
function writeCookie(name: string, value: string, expiresAt: number): void {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${name}=${encodeURIComponent(value)}; Path=/; ` +
    `Expires=${new Date(expiresAt).toUTCString()}; SameSite=Lax${secure}`;
}

// Remove a cookie
function deleteCookie(name: string): void {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

// The login token is a JWT. Its middle part contains the expiry time.
// Returns the expiry in milliseconds, or 0 if the token is unreadable.
function getTokenExpiry(token: string): number {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(atob(payload)).exp) * 1000;
  } catch {
    return 0;
  }
}

// ---------------------------------------------------------------------
// Read what is stored in the two cookies right now.
// The user part is cleaned with mapUser, so unexpected or missing
// fields cannot break the app. user is null when the cookie is missing
// or damaged.
// ---------------------------------------------------------------------
export function readStoredSession(): { token: string; user: AuthUser | null } {
  const token = readCookie(TOKEN_COOKIE);

  let user: AuthUser | null = null;
  try {
    const parsed = JSON.parse(readCookie(USER_COOKIE));
    if (parsed && typeof parsed.id === "string") {
      user = mapUser(parsed as PBAccount);
    }
  } catch {
    user = null; // empty or edited into something that is not JSON
  }

  return { token, user };
}

// Turn the cached user back into a record shape PocketBase accepts
function toRecord(user: AuthUser): RecordModel {
  return {
    ...user,
    collectionId: "",
    collectionName: "accounts",
  } as RecordModel;
}

// ---------------------------------------------------------------------
// On page load: restore the login from the cookies
// ---------------------------------------------------------------------
deleteCookie(LEGACY_COOKIE); // clean up the old combined cookie

const initial = readStoredSession();
if (initial.token && getTokenExpiry(initial.token) > Date.now()) {
  pb.authStore.save(
    initial.token,
    initial.user ? toRecord(initial.user) : null,
  );
} else {
  // No token, or it already expired
  deleteCookie(TOKEN_COOKIE);
  deleteCookie(USER_COOKIE);
}

// ---------------------------------------------------------------------
// Every time the login changes (login, logout, token refresh),
// update the two cookies.
// ---------------------------------------------------------------------
pb.authStore.onChange(() => {
  const { token, record } = pb.authStore;

  // Logged out: remove both cookies
  if (!token) {
    deleteCookie(TOKEN_COOKIE);
    deleteCookie(USER_COOKIE);
    return;
  }

  const expires = getTokenExpiry(token);
  writeCookie(TOKEN_COOKIE, token, expires);

  // Store only the fields the app needs, not the whole raw record.
  if (record) {
    const fullUser = mapUser(record as unknown as PBAccount);
    // IMPORTANT: ip_history and devices can grow large (many devices).
    // We strip them here to stay well under the ~4KB cookie limit.
    // The dashboard fetches them separately when needed.
    const slimUser = {
      ...fullUser,
      ip_history: undefined,
      devices: undefined,
    };
    writeCookie(USER_COOKIE, JSON.stringify(slimUser), expires);
  }
});
