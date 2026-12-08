// =====================================================================
// adminModules.ts
// One list that describes every admin area.
//
// It is the single source of truth for:
//   - the sidebar of the admin panel,
//   - the permission matrix shown on the role and account pages,
//   - the "module_permissions" keys stored on a role.
//
// "key" must match the module names used in the roles.module_permissions
// JSON and in the PocketBase rules.
// =====================================================================
import {
  Car,
  Contact,
  Globe,
  LayoutDashboard,
  Mail,
  Share2,
  Shield,
  Ticket,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AdminModule {
  /** Permission key, e.g. "accounts". */
  key: string;
  /** Route inside the admin panel. */
  path: string;
  /** i18n key of the label. */
  labelKey: string;
  icon: LucideIcon;
  /** Modules a staff member always sees once they can open the panel. */
  alwaysVisible?: boolean;
}

export const ADMIN_MODULES: readonly AdminModule[] = [
  {
    key: "admin_panel",
    path: "/admin",
    labelKey: "admin.nav.overview",
    icon: LayoutDashboard,
    alwaysVisible: true,
  },
  { key: "accounts", path: "/admin/accounts", labelKey: "admin.nav.accounts", icon: Users },
  { key: "persons", path: "/admin/persons", labelKey: "admin.nav.persons", icon: Contact },
  { key: "vehicles", path: "/admin/vehicles", labelKey: "admin.nav.vehicles", icon: Car },
  {
    key: "social_media",
    path: "/admin/social",
    labelKey: "admin.nav.social",
    icon: Share2,
  },
  { key: "emails", path: "/admin/emails", labelKey: "admin.nav.emails", icon: Mail },
  { key: "tickets", path: "/admin/tickets", labelKey: "admin.nav.tickets", icon: Ticket },
  {
    key: "admin_management",
    path: "/admin/admins",
    labelKey: "admin.nav.roles",
    icon: Shield,
  },
  { key: "vpn", path: "/admin/vpn", labelKey: "admin.nav.vpn", icon: Globe },
];

/**
 * Modules that can be granted read/write/delete separately.
 * The overview and the role management are implied by the panel access, so
 * they are not part of the matrix.
 */
export const PERMISSION_MODULES: readonly AdminModule[] = ADMIN_MODULES.filter(
  (module) => module.key !== "admin_panel",
);

/** Look up the module that owns a path (longest match wins). */
export function findModuleByPath(pathname: string): AdminModule | undefined {
  return [...ADMIN_MODULES]
    .sort((a, b) => b.path.length - a.path.length)
    .find(
      (module) =>
        pathname === module.path || pathname.startsWith(`${module.path}/`),
    );
}
