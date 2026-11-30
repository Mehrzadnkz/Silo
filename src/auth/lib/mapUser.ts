// =====================================================================
// mapUser.ts
// Converts a raw PocketBase record into the AuthUser object the app uses.
// PocketBase may leave some fields empty (undefined); this file fills in
// safe defaults so the rest of the app never has to check for undefined.
// =====================================================================
import type { AuthUser } from "../types/auth";

// The shape of an "accounts" record as it comes from PocketBase.
// Every field except id may be missing, so they are optional (?).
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
}

// Raw PocketBase record -> clean AuthUser
export function mapUser(model: PBAccount): AuthUser {
  return {
    id: model.id,
    username: model.username || "", // empty text instead of undefined
    first_name: model.first_name || "",
    last_name: model.last_name || "",
    email: model.email || "",
    phone_number: model.phone_number || "",
    verified: model.verified === true, // only a real true counts
    status: model.status === true,
    ban: model.ban === true,
    role: model.role || "",
  };
}
