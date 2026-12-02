// =====================================================================
// mapUser.ts
// =====================================================================
import type { AuthUser, UserDevice, Permissions } from "../types/auth";

type JsonField<T> = T | string | null | undefined;

export interface PBAccount {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  verified?: boolean;
  status?: boolean;
  ban?: boolean;
  role?: string;
  avatar?: string;
  permissions_overrides?: Partial<Permissions>;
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
  return {
    id: model.id,
    username: model.username || "",
    first_name: model.first_name || "",
    last_name: model.last_name || "",
    email: model.email || "",
    phone_number: model.phone_number || "",
    verified: model.verified === true,
    status: model.status === true,
    ban: model.ban === true,
    role: model.role || "",
    avatar: model.avatar || "",
    permissions_overrides: model.permissions_overrides || {},
    ip_history: parseJson<Record<string, number>>(
      model.ip_history,
      {},
      "object",
    ),
    devices: parseJson<UserDevice[]>(model.devices, [], "array"),
  };
}
