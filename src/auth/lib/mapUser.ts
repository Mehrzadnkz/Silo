// =====================================================================
// mapUser.ts
// Converts a raw PocketBase record into the AuthUser object.
// =====================================================================
import type { AuthUser, UserDevice, Permissions } from "../types/auth";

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
  ip_history?: Record<string, number>;
  devices?: UserDevice[];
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
    ip_history: model.ip_history || {},
    devices: model.devices || [],
  };
}
