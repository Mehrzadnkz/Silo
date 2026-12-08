// =====================================================================
// accounts.service.ts
// Everything the staff panel does to a single account.
//
// The backend protects these calls with two rules:
//   update : @request.auth.role.rank > role.rank (or the account itself)
//   delete : @request.auth.full_access = true
// so a lower ranked admin can never rewrite a higher ranked one, and only
// a founder may delete an account. The UI mirrors those checks before it
// renders the buttons, but the server stays authoritative.
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";
import type { ModulePermissions } from "@/auth/types/auth";
import type { AdminAccount, AdminRole } from "./admin.service";

// The identity fields the panel is allowed to edit.
export interface AccountIdentityInput {
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  verified?: boolean;
  status?: boolean;
}

// Overrides replace the role permissions for this single account.
export interface AccountOverridesInput {
  module_permissions?: ModulePermissions;
  full_access?: boolean;
  can_view_logs?: boolean;
}

/** Load one account together with its role record. */
export async function getAccount(accountId: string): Promise<AdminAccount> {
  return pb.collection("accounts").getOne<AdminAccount>(accountId, {
    expand: "role",
  });
}

/** Load one role (used when the expansion is not enough). */
export async function getRole(roleId: string): Promise<AdminRole> {
  return pb.collection("roles").getOne<AdminRole>(roleId);
}

/** Update the plain identity fields of an account. */
export async function updateAccountIdentity(
  accountId: string,
  input: AccountIdentityInput,
): Promise<AdminAccount> {
  return pb
    .collection("accounts")
    .update<AdminAccount>(accountId, input, { expand: "role" });
}

/** Move an account to another role. */
export async function setAccountRole(
  accountId: string,
  roleId: string,
): Promise<AdminAccount> {
  return pb
    .collection("accounts")
    .update<AdminAccount>(accountId, { role: roleId }, { expand: "role" });
}

/** Ban or unban an account. A banned account cannot sign in. */
export async function setAccountBan(
  accountId: string,
  ban: boolean,
): Promise<AdminAccount> {
  return pb.collection("accounts").update<AdminAccount>(accountId, { ban });
}

/**
 * Replace the permission overrides of an account.
 * Passing an empty object removes every override, so the account falls back
 * to the permissions of its role.
 */
export async function setAccountOverrides(
  accountId: string,
  overrides: AccountOverridesInput,
): Promise<AdminAccount> {
  return pb
    .collection("accounts")
    .update<AdminAccount>(accountId, { permissions_overrides: overrides });
}

/** Delete an account. Founder only - the rule rejects everyone else. */
export async function deleteAccount(accountId: string): Promise<void> {
  await pb.collection("accounts").delete(accountId);
}

/** Send a password reset email to the account address. */
export async function requestPasswordReset(email: string): Promise<void> {
  await pb.collection("accounts").requestPasswordReset(email);
}
