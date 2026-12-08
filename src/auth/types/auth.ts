// =====================================================================
// auth.ts
// All TypeScript types used by the auth (login / register / OTP) system.
// Types do not exist at runtime; they only help the editor catch mistakes.
// =====================================================================

// The structure of module permissions.
// Example: { "vehicles": ["read", "write"], "persons": ["read"] }
export type ModulePermission = "read" | "write" | "delete";
export type ModulePermissions = Record<string, ModulePermission[]>;

// The permissions that can be assigned to a role or a specific user.
// "rank" is a comparable seniority number stored on the role.
// The backend rules use it to decide who may edit whom:
// a staff member can only manage accounts and roles below their own rank.
// "can_view_logs" gates the sensitive activity data (devices, IP history).
export interface Permissions {
  full_access: boolean;
  is_founder: boolean;
  can_view_logs: boolean;
  rank: number;
  module_permissions: ModulePermissions;
}

// A single device entry stored in the user's "devices" JSON array.
// It records which OS/browser/IP was used and when it was first/last seen.
export interface UserDevice {
  os: string;
  browser: string;
  ip: string;
  location: string;
  first_seen: string;
  last_seen: string;
}

// A logged-in user as the app uses it
export interface AuthUser {
  id: string;
  avatar?: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string; // international format, example: +989123456789
  verified: boolean; // true after the OTP code was confirmed
  status: boolean;
  ban: boolean; // true when the account is blocked
  role: string;

  // Overrides for this specific user (if any)
  permissions_overrides?: Partial<Permissions>;

  // These two fields are optional and are NOT stored in the cookie.
  // The dashboard fetches them separately via getFullProfile() to keep
  // the cookie small (browsers limit cookies to ~4KB).
  ip_history?: Record<string, number>;
  devices?: UserDevice[];
}

// Error messages shown under form fields.
// Each key matches one input; "form" is a general error for the whole form.
export interface AuthError {
  identifier?: string;
  username?: string;
  email?: string;
  phone_number?: string;
  password?: string;
  confirmPassword?: string;
  code?: string;
  terms?: string;
  form?: string;
}

// Data sent when the user logs in
export interface LoginPayload {
  identifier: string; // email, username or phone number
  password: string;
}

// Result of a login. There are two possible shapes:
//  1) the user is NOT verified yet -> send them to the OTP page
//  2) the user is verified        -> login is complete, we have a token
export type LoginResult =
  | {
      needsVerification: true;
      userId: string;
      phone_number: string;
    }
  | {
      needsVerification: false;
      token: string;
      user: AuthUser;
    };

// Data sent when the user registers
export interface RegisterPayload {
  username?: string; // optional
  email?: string; // optional
  phone_number: string; // required, international format
  password: string;
  passwordConfirm: string;
  role?: string; // optional, default is "03k7zzjwon"
  verified?: boolean; // optional, default is false
}

// Result of a successful registration
export interface RegisterResult {
  userId: string;
  phone_number: string;
}

// Data sent when the user enters the 6 digit code
export interface OtpVerifyPayload {
  userId: string;
  code: string;
}

// Result of a successful code verification
export interface OtpVerifyResponse {
  token: string;
  user: AuthUser;
}
