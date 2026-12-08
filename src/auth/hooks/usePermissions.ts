// =====================================================================
// usePermissions.ts
// Combines the role permissions with the per-account overrides into one
// object the UI can rely on.
//
// A permission is allowed when either:
//   1. the role has "full_access" (or the role is the founder), or
//   2. the module lists the action (read / write / delete), or
//   3. the account itself has an override for that module.
// =====================================================================
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/auth";
import { getRoleDetails } from "@/auth/services/auth.service";
import type { Permissions, ModulePermission } from "@/auth/types/auth";

// Used before the role request finishes, and for accounts without a role.
const DEFAULT_PERMISSIONS: Permissions = {
  full_access: false,
  is_founder: false,
  can_view_logs: false,
  rank: 0,
  module_permissions: {},
};

export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] =
    useState<Permissions>(DEFAULT_PERMISSIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const calculate = async () => {
      let base = { ...DEFAULT_PERMISSIONS };

      if (user?.role) {
        const rolePerms = await getRoleDetails(user.role);
        if (rolePerms) base = rolePerms;
      }

      const overrides = user?.permissions_overrides || {};

      const merged: Permissions = {
        ...base,
        ...overrides,
        // Module permissions are merged key by key so an override for one
        // module does not drop the permissions of the other modules.
        module_permissions: {
          ...base.module_permissions,
          ...(overrides.module_permissions || {}),
        },
      };

      // The founder can do everything, even if the record lost a flag.
      if (merged.is_founder) {
        merged.full_access = true;
        merged.can_view_logs = true;
      }

      // A senior role implicitly reaches at least as high as any lower role,
      // but never higher than what the record states.
      if (!merged.rank && base.rank) merged.rank = base.rank;

      if (!active) return;
      setPermissions(merged);
      setLoading(false);
    };

    void calculate();

    return () => {
      active = false;
    };
  }, [user?.role, user?.permissions_overrides]);

  // Check if the user has a specific permission on a module.
  // Memoised so pages can safely list it in their effect dependencies.
  const hasAccess = useCallback(
    (module: string, action: ModulePermission = "read"): boolean => {
      if (permissions.full_access) return true;
      const modulePerms = permissions.module_permissions[module];
      return modulePerms ? modulePerms.includes(action) : false;
    },
    [permissions],
  );

  // Shortcut for the "may I see devices / IP history" question.
  const canViewLogs = permissions.full_access || permissions.can_view_logs;

  // Does the viewer outrank the given rank? Mirrors the backend rule that
  // protects higher roles from being edited by lower staff.
  const outranks = useCallback(
    (rank: number): boolean => permissions.full_access || permissions.rank > rank,
    [permissions],
  );

  return {
    permissions,
    loading,
    hasAccess,
    canViewLogs,
    rank: permissions.rank,
    outranks,
  };
}
