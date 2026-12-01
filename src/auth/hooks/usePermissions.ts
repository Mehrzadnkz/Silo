// =====================================================================
// usePermissions.ts
// A hook that combines role permissions with user-specific overrides.
// =====================================================================
import { useEffect, useState } from "react";
import { useAuth } from "@/auth";
import { getRoleDetails } from "@/auth/services/auth.service";
import type { Permissions, ModulePermission } from "@/auth/types/auth";

const DEFAULT_PERMISSIONS: Permissions = {
  full_access: false,
  is_founder: false,
  module_permissions: {},
};

export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] =
    useState<Permissions>(DEFAULT_PERMISSIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calculate = async () => {
      let base = { ...DEFAULT_PERMISSIONS };

      if (user?.role) {
        const rolePerms = await getRoleDetails(user.role);
        if (rolePerms) base = rolePerms;
      }

      const overrides = user?.permissions_overrides || {};

      const finalPermissions: Permissions = {
        ...base,
        ...overrides,
        // Merge module_permissions carefully so overrides don't wipe out the whole object
        module_permissions: {
          ...base.module_permissions,
          ...(overrides.module_permissions || {}),
        },
      };

      if (finalPermissions.is_founder) {
        finalPermissions.full_access = true;
      }

      setPermissions(finalPermissions);
      setLoading(false);
    };

    calculate();
  }, [user?.role, user?.permissions_overrides]);

  // Check if the user has a specific permission on a module.
  const hasAccess = (
    module: string,
    action: ModulePermission = "read",
  ): boolean => {
    if (permissions.full_access) return true;
    const modulePerms = permissions.module_permissions[module];
    return modulePerms ? modulePerms.includes(action) : false;
  };

  return { permissions, loading, hasAccess };
}
