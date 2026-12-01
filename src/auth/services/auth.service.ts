// @Cspell:disable
// =====================================================================
// auth.service.ts
// Register, login, logout, "who is logged in" and session validation.
// These are the only functions in the app that talk to the "accounts"
// collection of PocketBase for authentication.
// =====================================================================
import { ClientResponseError } from "pocketbase";
import { pb, readStoredSession } from "../lib/pocketbase";
import { mapUser, type PBAccount } from "../lib/mapUser";
import type {
  AuthUser,
  LoginPayload,
  LoginResult,
  RegisterPayload,
} from "../types/auth";
import { sendOtp } from "./otp.service";

// ---------------------------------------------------------------------
// Turns whatever the user typed in the login box into a value
// PocketBase can find in the database.
//   "me@mail.com"      -> stays as is (email)
//   "09123456789"      -> "+989123456789" (phone, local format)
//   "9123456789"       -> "+989123456789" (phone, without leading zero)
//   "00989123456789"   -> "+989123456789"
//   "+989123456789"    -> stays as is
//   "john_doe"         -> stays as is (username)
// Note: this assumes Iranian numbers for the local formats.
// ---------------------------------------------------------------------
function normalizeIdentifier(raw: string): string {
  const v = raw.trim();
  if (v.includes("@")) return v; // it is an email

  // Remove spaces and dashes, for example "0912 345-6789"
  const compact = v.replace(/[\s-]/g, "");

  if (/^\+\d{8,15}$/.test(compact)) return compact;
  if (/^00\d{8,15}$/.test(compact)) return `+${compact.slice(2)}`;
  if (/^09\d{9}$/.test(compact)) return `+98${compact.slice(1)}`;
  if (/^9\d{9}$/.test(compact)) return `+98${compact}`;

  return v; // otherwise treat it as a username
}

// ---------------------------------------------------------------------
// Checks the password with PocketBase.
// Only a "wrong email/password" answer (HTTP 400) becomes
// "Invalid credentials". Other problems (for example the server being
// offline) keep their own error, so we do not show a wrong message.
// ---------------------------------------------------------------------
async function authenticate(identifier: string, password: string) {
  try {
    return await pb
      .collection("accounts")
      .authWithPassword(normalizeIdentifier(identifier), password);
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 400) {
      throw new Error("Invalid credentials", { cause: err });
    }
    throw err;
  }
}

// ---------------------------------------------------------------------
// REGISTER
// 1) creates the account. The server hook (accounts.pb.js) gives it the
//    "user" role automatically and PocketBase sets verified = false.
// 2) asks the server to send the first OTP code.
// The caller then moves the user to the OTP page.
// ---------------------------------------------------------------------
export async function register(
  payload: RegisterPayload,
): Promise<{ userId: string; phone_number: string }> {
  const record = await pb.collection("accounts").create({
    username: payload.username || undefined, // optional field
    email: payload.email || undefined, // optional field
    phone_number: payload.phone_number,
    password: payload.password,
    passwordConfirm: payload.passwordConfirm,
    // The role is NOT sent from here on purpose: the server decides it.
  });

  await sendOtp(record.id);

  return {
    userId: record.id,
    phone_number: record.phone_number,
  };
}

// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// TRACK LOGIN
// Calls the custom route /api/track-login to record the IP and device.
// This is called AFTER a successful login, so it can never break the
// login response. Failures are silently ignored.
// ---------------------------------------------------------------------
export async function trackLogin(userId: string): Promise<void> {
  try {
    await pb.send("/api/track-login", {
      method: "POST",
      body: JSON.stringify({ userId }),
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // Silent failure: tracking is not critical.
  }
}

// ---------------------------------------------------------------------
// LOGIN (email, username or phone number + password)
// ---------------------------------------------------------------------
export async function login(payload: LoginPayload): Promise<LoginResult> {
  const authData = await authenticate(payload.identifier, payload.password);
  const user = mapUser(authData.record as unknown as PBAccount);

  if (user.ban) {
    pb.authStore.clear();
    throw new Error("Account banned");
  }

  if (!user.verified) {
    pb.authStore.clear();
    try {
      await sendOtp(user.id);
    } catch {
      console.log("Failed to send OTP during login");
    }
    return {
      needsVerification: true,
      userId: user.id,
      phone_number: user.phone_number,
    };
  }

  // AFTER a successful login, record the IP and device.
  void trackLogin(user.id);

  return {
    needsVerification: false,
    token: authData.token,
    user,
  };
}

// Log out: remove the saved login (both cookies are deleted by the
// onChange listener in pocketbase.ts)
export function logout(): void {
  pb.authStore.clear();
}

// ---------------------------------------------------------------------
// The user who is logged in right now (from memory), or null.
// Banned or unverified users count as "not logged in", so they can
// never see protected pages, even for a moment.
// NOTE: this data comes from the cookie, so it is only for display.
// validateSession() below is what checks it against the server.
// ---------------------------------------------------------------------
export function getCurrentUser(): AuthUser | null {
  if (!pb.authStore.isValid) return null;
  const record = pb.authStore.record as unknown as PBAccount | null;
  if (!record) return null;

  const user = mapUser(record);
  if (user.ban || !user.verified) return null;
  return user;
}

// Quick yes/no: is somebody logged in with a valid token?
export function isAuthenticated(): boolean {
  return pb.authStore.isValid;
}

// ---------------------------------------------------------------------
// SESSION VALIDATION (anti-tamper check)
// Asks the server who this token really belongs to and compares the
// answer with the data that was saved in the cookie.
//
// The user is logged out when:
//   - the token cookie was removed or changed while the page was open
//   - the server rejects the token (expired, deleted account, ...)
//   - the account is banned or not verified
//   - the user cookie differs from the server data (it was edited)
//
// Note: if an admin legitimately changes this user's data (for example
// the role), the cookie also differs, so the user is logged out once
// and gets the fresh data on the next login. That is intended.
//
// Returns the real user, or null when the session is not valid.
// ---------------------------------------------------------------------
export async function validateSession(): Promise<AuthUser | null> {
  const stored = readStoredSession();

  if (!stored.token || stored.token !== pb.authStore.token) {
    pb.authStore.clear();
    return null;
  }

  try {
    const res = await pb.collection("accounts").authRefresh();
    const fresh = mapUser(res.record as unknown as PBAccount);

    if (fresh.ban || !fresh.verified) {
      pb.authStore.clear();
      return null;
    }

    if (stored.user) {
      const stripHeavyFields = (u: AuthUser) => {
        const copy = { ...u };
        delete copy.ip_history;
        delete copy.devices;
        delete copy.avatar;
        return copy;
      };

      const slimStored = stripHeavyFields(stored.user);
      const slimFresh = stripHeavyFields(fresh);

      if (JSON.stringify(slimStored) !== JSON.stringify(slimFresh)) {
        pb.authStore.clear();
        return null;
      }
    }

    return fresh;
  } catch (err) {
    if (
      err instanceof ClientResponseError &&
      [400, 401, 403, 404].includes(err.status)
    ) {
      pb.authStore.clear();
      return null;
    }
    return getCurrentUser();
  }
}

// ---------------------------------------------------------------------
// HEARTBEAT
// Tells the server "I'm still here" so it can mark the user as online.
// Should be called every ~60 seconds while the user is active.
// Silently fails: a missed heartbeat is not critical.
// ---------------------------------------------------------------------
export async function sendHeartbeat(): Promise<void> {
  if (!pb.authStore.isValid) return;
  const userId = pb.authStore.record?.id;
  if (!userId) return;

  try {
    await pb.send("/api/heartbeat", {
      method: "POST",
      body: JSON.stringify({ userId }),
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // Silent failure: heartbeat is not critical.
  }
}

// ---------------------------------------------------------------------
// GET FULL PROFILE
// Fetches the full account record, including ip_history and devices.
// Used by the dashboard's Security tab.
// Throws if the user is not authenticated.
// ---------------------------------------------------------------------
export async function getFullProfile(): Promise<PBAccount> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("No user record");

  const record = await pb.collection("accounts").getOne(userId);
  return record as unknown as PBAccount;
}

// ---------------------------------------------------------------------
// UPDATE PROFILE
// Updates the user's profile data (name, username, avatar, etc.)
// ---------------------------------------------------------------------
export async function updateProfile(formData: FormData): Promise<AuthUser> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("No user record");

  // Send the FormData to PocketBase. FormData is required for file uploads.
  const record = await pb.collection("accounts").update(userId, formData);

  // Update the local auth store with the new record
  pb.authStore.save(pb.authStore.token, record);

  return mapUser(record as unknown as PBAccount);
}
// ---------------------------------------------------------------------
// SET AVATAR FROM URL
// Tells the server to download an image from a URL and set it as the avatar.
// ---------------------------------------------------------------------
export async function setAvatarFromUrl(
  userId: string,
  url: string,
): Promise<string> {
  const res = await pb.send("/api/set-avatar-from-url", {
    method: "POST",
    body: JSON.stringify({ userId, url }),
    headers: { "Content-Type": "application/json" },
  });

  return res.avatar; // The new filename from PocketBase
}

// Get Role Name
const roleCache: Record<string, string> = {};

export async function getRoleName(roleId: string): Promise<string> {
  if (!roleId) return "Unknown";
  if (roleCache[roleId]) return roleCache[roleId];

  try {
    const record = await pb.collection("roles").getOne(roleId);
    const name = record.name || "Unknown";
    roleCache[roleId] = name;
    return name;
  } catch {
    return "Unknown";
  }
}
