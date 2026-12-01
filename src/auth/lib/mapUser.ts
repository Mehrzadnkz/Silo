// =====================================================================
// mapUser.ts
// Converts a raw PocketBase record into the AuthUser object the app uses.
// PocketBase may leave some fields empty (undefined); this file fills in
// safe defaults so the rest of the app never has to check for undefined.
//
// WHY WE PARSE JSON STRINGS?
//   The "devices" and "ip_history" fields are stored as Text (JSON
//   strings) in PocketBase to avoid a bug where saving raw arrays
//   causes PocketBase to store ASCII bytes. This function parses
//   the strings back into real objects/arrays.
// =====================================================================
import type { AuthUser, UserDevice } from "../types/auth";

type JsonField<T> = T | string | null | undefined;

export interface PBAccount {
  id: string;
  avatar?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  verified?: boolean;
  status?: boolean;
  ban?: boolean;
  role?: string;
  ip_history?: JsonField<Record<string, number>>;
  devices?: JsonField<UserDevice[]>;
}

function parseJson<T>(
  value: JsonField<T>,
  fallback: T,
  expectedType: "object" | "array",
): T {
  if (!value) return fallback;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (expectedType === "array" && Array.isArray(parsed)) return parsed as T;
      if (
        expectedType === "object" &&
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        return parsed as T;
      }
    } catch {
      return fallback;
    }
  }

  if (expectedType === "array" && Array.isArray(value)) return value as T;
  if (
    expectedType === "object" &&
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value as T;
  }

  return fallback;
}

export function mapUser(model: PBAccount): AuthUser {
  const parsedIpHistory = parseJson<Record<string, number>>(
    model.ip_history,
    {},
    "object",
  );

  const parsedDevices = parseJson<UserDevice[]>(model.devices, [], "array");

  return {
    id: model.id,
    avatar: model.avatar || "",
    username: model.username || "",
    first_name: model.first_name || "",
    last_name: model.last_name || "",
    email: model.email || "",
    phone_number: model.phone_number || "",
    verified: model.verified === true,
    status: model.status === true,
    ban: model.ban === true,
    role: model.role || "",
    ip_history: parsedIpHistory,
    devices: parsedDevices,
  };
}
