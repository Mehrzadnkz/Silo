// =====================================================================
// admin.service.ts
// Data access for the staff-only pages. Every call here relies on the
// collection rules from pb_migrations (staff = a signed-in account whose
// role is set and is not the default Member role).
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";
import type { Permissions, UserDevice } from "@/auth/types/auth";
import { normalizeModulePermissions } from "@/lib/permissions";

export interface AdminRoleRef {
  id: string;
  name?: string;
  rank?: number;
  full_access?: boolean;
  is_founder?: boolean;
  can_view_logs?: boolean;
}

export interface AdminAccount {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  role?: string;
  verified?: boolean;
  ban?: boolean;
  status?: boolean;
  avatar?: string;
  created: string;
  updated?: string;
  // Stored as text in PocketBase, so the page parses them defensively.
  devices?: string | UserDevice[] | null;
  ip_history?: string | Record<string, number> | null;
  permissions_overrides?: Partial<Permissions> | null;
  expand?: {
    role?: AdminRoleRef;
  };
}

export interface AdminRole {
  id: string;
  name: string;
  rank?: number;
  full_access?: boolean;
  is_founder?: boolean;
  can_view_logs?: boolean;
  module_permissions?: Record<string, string[]> | string;
}

export interface AdminPerson {
  id: string;
  first_name?: string;
  last_name?: string;
  father_name?: string;
  nationality?: string;
  birthday?: string;
  gender?: string;
  created: string;
}

export interface AdminVpnConfig {
  id: string;
  config_name: string;
  server_address: string;
  config_data?: string;
  is_active?: boolean;
  user: string;
  created: string;
  expand?: {
    user?: {
      id: string;
      username?: string;
      first_name?: string;
      last_name?: string;
      email?: string;
    };
  };
}

export interface AdminSubscription {
  id: string;
  user: string;
  plan?: string;
  price: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface AdminStats {
  accounts: number;
  persons: number;
  tickets: number;
  vpnConfigs: number;
  subscriptions: number;
  emails: number;
}

export async function listAccounts(): Promise<AdminAccount[]> {
  return pb.collection("accounts").getFullList<AdminAccount>({
    sort: "-created",
    expand: "role",
  });
}

export async function updateAccount(
  id: string,
  changes: { role?: string; ban?: boolean },
): Promise<AdminAccount> {
  return pb.collection("accounts").update<AdminAccount>(id, changes);
}

export async function listRoles(): Promise<AdminRole[]> {
  return pb.collection("roles").getFullList<AdminRole>({
    sort: "-full_access,-is_founder",
  });
}

export async function listPersons(): Promise<AdminPerson[]> {
  return pb.collection("person").getFullList<AdminPerson>({
    sort: "-created",
  });
}

export async function listVpnConfigs(): Promise<AdminVpnConfig[]> {
  return pb.collection("vpn_configs").getFullList<AdminVpnConfig>({
    sort: "-created",
    expand: "user",
  });
}

export async function updateVpnConfig(
  id: string,
  changes: { is_active: boolean },
): Promise<AdminVpnConfig> {
  return pb.collection("vpn_configs").update<AdminVpnConfig>(id, changes);
}

export async function listSubscriptions(): Promise<AdminSubscription[]> {
  return pb.collection("subscriptions").getFullList<AdminSubscription>({
    sort: "-created",
  });
}

/** Subscriptions that belong to one account (account detail page). */
export async function listSubscriptionsForAccount(
  accountId: string,
): Promise<AdminSubscription[]> {
  return pb.collection("subscriptions").getFullList<AdminSubscription>({
    filter: `user = "${accountId}"`,
    sort: "-created",
  });
}

/** VPN configs that belong to one account (account detail page). */
export async function listVpnConfigsForAccount(
  accountId: string,
): Promise<AdminVpnConfig[]> {
  return pb.collection("vpn_configs").getFullList<AdminVpnConfig>({
    filter: `user = "${accountId}"`,
    sort: "-created",
  });
}

// One lightweight request per collection; only the total is needed.
async function collectionTotal(collection: string): Promise<number> {
  try {
    const result = await pb.collection(collection).getList(1, 1);
    return result.totalItems;
  } catch {
    return 0;
  }
}

export async function getAdminStats(): Promise<AdminStats> {
  const [accounts, persons, tickets, vpnConfigs, subscriptions, emails] =
    await Promise.all([
      collectionTotal("accounts"),
      collectionTotal("person"),
      collectionTotal("tickets"),
      collectionTotal("vpn_configs"),
      collectionTotal("subscriptions"),
      collectionTotal("emails"),
    ]);

  return { accounts, persons, tickets, vpnConfigs, subscriptions, emails };
}

export function getAccountName(account: {
  first_name?: string;
  last_name?: string;
  username?: string;
  email?: string;
  id?: string;
}): string {
  const fullName =
    `${account.first_name ?? ""} ${account.last_name ?? ""}`.trim();

  return (
    fullName || account.username || account.email || account.id || "—"
  );
}

export function parseModulePermissions(
  value: Record<string, string[]> | string | undefined,
): Record<string, string[]> {
  // Kept as a thin wrapper so existing imports keep working while every
  // page normalises the JSON the same way.
  return normalizeModulePermissions(value);
}
