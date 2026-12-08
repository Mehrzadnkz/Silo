// @Cspell:disable
// =====================================================================
// auth.service.ts
// All authentication and session validation logic.
// =====================================================================
import { ClientResponseError } from "pocketbase";
import { pb, readStoredSession } from "../lib/pocketbase";
import { mapUser, type PBAccount } from "../lib/mapUser";
import type {
  AuthUser,
  LoginPayload,
  LoginResult,
  RegisterPayload,
  Permissions,
} from "../types/auth";
import { sendOtp } from "./otp.service";
import { clearSessionKey, rotateSessionKey } from "../lib/session";
import { registerCurrentSession } from "@/services/sessions.service";
import { normalizeModulePermissions } from "@/lib/permissions";

// ---------------------------------------------------------------------
// Normalize the identifier (email, phone, or username) for login.
// ---------------------------------------------------------------------
function normalizeIdentifier(raw: string): string {
  const v = raw.trim();
  if (v.includes("@")) return v;
  const compact = v.replace(/[\s-]/g, "");
  if (/^\+\d{8,15}$/.test(compact)) return compact;
  if (/^00\d{8,15}$/.test(compact)) return `+${compact.slice(2)}`;
  if (/^09\d{9}$/.test(compact)) return `+98${compact.slice(1)}`;
  if (/^9\d{9}$/.test(compact)) return `+98${compact}`;
  return v;
}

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
// ---------------------------------------------------------------------
// The default role for self-registered accounts ("Member").
// Without it the account has an empty role and therefore no permissions.
const DEFAULT_ROLE_ID = "03k7zzjwon";

export async function register(
  payload: RegisterPayload,
): Promise<{ userId: string; phone_number: string }> {
  const record = await pb.collection("accounts").create({
    username: payload.username || undefined,
    email: payload.email || undefined,
    phone_number: payload.phone_number,
    password: payload.password,
    passwordConfirm: payload.passwordConfirm,
    role: payload.role || DEFAULT_ROLE_ID,
  });

  await sendOtp(record.id);

  return { userId: record.id, phone_number: record.phone_number };
}

// ---------------------------------------------------------------------
// LOGIN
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
      // Ignore OTP send errors here. The OTP page has a resend button.
    }
    return {
      needsVerification: true,
      userId: user.id,
      phone_number: user.phone_number,
    };
  }

  // AFTER a successful login, record the IP and device.
  void trackLogin(user.id);

  // A new login means a new device session for this browser.
  rotateSessionKey();
  void registerCurrentSession().catch(() => {});

  return { needsVerification: false, token: authData.token, user };
}

// ---------------------------------------------------------------------
// LOGOUT
// ---------------------------------------------------------------------
export function logout(): void {
  pb.authStore.clear();
  clearSessionKey();
}

// ---------------------------------------------------------------------
// GET CURRENT USER
// ---------------------------------------------------------------------
export function getCurrentUser(): AuthUser | null {
  if (!pb.authStore.isValid) return null;
  const record = pb.authStore.record as unknown as PBAccount | null;
  if (!record) return null;
  const user = mapUser(record);
  if (user.ban || !user.verified) return null;
  return user;
}

// ---------------------------------------------------------------------
// SESSION VALIDATION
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
// TRACK LOGIN (IP & Device)
// ---------------------------------------------------------------------
export async function trackLogin(userId: string): Promise<void> {
  try {
    await pb.send("/api/track-login", {
      method: "POST",
      body: JSON.stringify({ userId }),
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // Silent failure
  }
}

// ---------------------------------------------------------------------
// HEARTBEAT (keeps "status" / "last_activity" accurate)
// The server route is defined in pb_hooks/status_tracking.pb.js and marks
// the user offline after 5 minutes without a heartbeat.
// ---------------------------------------------------------------------
export async function sendHeartbeat(): Promise<void> {
  const userId = pb.authStore.record?.id;
  if (!pb.authStore.isValid || !userId) return;

  try {
    await pb.send("/api/heartbeat", {
      method: "POST",
      body: JSON.stringify({ userId }),
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // Silent failure: heartbeats are best-effort and retried on the next tick.
  }
}

// ---------------------------------------------------------------------
// GET FULL PROFILE
// ---------------------------------------------------------------------
export async function getFullProfile(): Promise<PBAccount> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("No user record");
  const record = await pb.collection("accounts").getOne(userId);
  return record as unknown as PBAccount;
}

// ---------------------------------------------------------------------
// GET ROLE DETAILS (with cache)
// ---------------------------------------------------------------------
const roleDetailsCache: Record<string, Permissions> = {};

export async function getRoleDetails(
  roleId: string,
): Promise<Permissions | null> {
  if (!roleId) return null;
  if (roleDetailsCache[roleId]) return roleDetailsCache[roleId];

  try {
    const record = await pb.collection("roles").getOne(roleId);
    const details: Permissions = {
      full_access: record.full_access === true,
      is_founder: record.is_founder === true,
      can_view_logs: record.can_view_logs === true,
      rank: typeof record.rank === "number" ? record.rank : 0,
      module_permissions: normalizeModulePermissions(record.module_permissions),
    };
    roleDetailsCache[roleId] = details;
    return details;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------
// UPDATE PROFILE
// ---------------------------------------------------------------------
export async function updateProfile(formData: FormData): Promise<AuthUser> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("No user record");

  const record = await pb.collection("accounts").update(userId, formData);
  pb.authStore.save(pb.authStore.token, record);

  return mapUser(record as unknown as PBAccount);
}

// ---------------------------------------------------------------------
// CHANGE PASSWORD
// PocketBase validates "oldPassword" itself: a wrong current password
// comes back as a 400 response.
// ---------------------------------------------------------------------
export async function changePassword(payload: {
  oldPassword: string;
  password: string;
  passwordConfirm: string;
}): Promise<void> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("No user record");

  try {
    const record = await pb.collection("accounts").update(userId, payload);
    pb.authStore.save(pb.authStore.token, record);
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 400) {
      throw new Error("Invalid current password", { cause: err });
    }
    throw err;
  }
}

// ---------------------------------------------------------------------
// SET AVATAR FROM URL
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

  return res.avatar;
}

// ---------------------------------------------------------------------
// REQUEST EMAIL CHANGE
// Asks PocketBase to send a verification email to the NEW address.
// ---------------------------------------------------------------------
export async function requestEmailChange(newEmail: string): Promise<void> {
  if (!pb.authStore.isValid) throw new Error("Not authenticated");
  await pb.collection("accounts").requestEmailChange(newEmail);
}
