// =====================================================================
// Admin/Roles.tsx
// Read-only overview of the roles: their rank, the flags that bypass the
// module matrix, and how many accounts use them.
//
// Roles are edited in the PocketBase dashboard on purpose - the API rules
// of the roles collection have no create / update / delete rule, so a
// compromised staff token cannot grant itself more power.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, Info, ShieldCheck, Users } from "lucide-react";
import { MODULE_ACTIONS, normalizeModulePermissions } from "@/lib/permissions";
import {
  listAccounts,
  listRoles,
  type AdminAccount,
  type AdminRole,
} from "@/services/admin.service";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminRoles() {
  const { t } = useTranslation();

  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [roleList, accountList] = await Promise.all([
          listRoles(),
          listAccounts(),
        ]);
        if (!active) return;
        setRoles(roleList);
        setAccounts(accountList);
        setFailed(false);
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const account of accounts) {
      const key = account.role ?? "";
      result[key] = (result[key] ?? 0) + 1;
    }
    return result;
  }, [accounts]);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="h-48 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
          {t("admin.roles.title")}
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          {t("admin.roles.subtitle")}
        </p>
      </header>

      <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-800 dark:bg-blue-900/20 dark:text-blue-200">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <p>{t("admin.roles.readOnlyHint")}</p>
      </div>

      {failed ? (
        <p className="text-xs text-red-600 dark:text-red-400">
          {t("admin.roles.error")}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => {
            const permissions = normalizeModulePermissions(role.module_permissions);
            const modules = Object.keys(permissions);

            return (
              <Card key={role.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-2">
                    <span>{role.name}</span>
                    <span className="flex items-center gap-1.5">
                      {role.is_founder && (
                        <Badge>
                          <ShieldCheck />
                          {t("admin.roles.founder")}
                        </Badge>
                      )}
                      {role.full_access && (
                        <Badge variant="secondary">
                          {t("admin.roles.fullAccess")}
                        </Badge>
                      )}
                      {role.can_view_logs && (
                        <Badge variant="outline">
                          <Eye />
                          {t("admin.accountDetail.logsAllowed")}
                        </Badge>
                      )}
                    </span>
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 text-xs">
                    <Users className="size-3" />
                    {t("admin.roles.accounts", { count: counts[role.id] ?? 0 })}
                    <span className="text-neutral-400">·</span>
                    {t("admin.access.rank", { rank: role.rank ?? 0 })}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-2">
                  {role.full_access ? (
                    <p className="text-xs text-neutral-500">
                      {t("admin.roles.everyModule")}
                    </p>
                  ) : modules.length === 0 ? (
                    <p className="text-xs text-neutral-400">
                      {t("admin.roles.noModules")}
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {modules.map((module) => (
                        <li
                          key={module}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="truncate font-medium text-neutral-700 dark:text-neutral-200">
                            {module}
                          </span>
                          <span className="flex shrink-0 gap-1">
                            {MODULE_ACTIONS.map((action) => (
                              <span
                                key={action}
                                className={
                                  permissions[module].includes(action)
                                    ? "rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                    : "rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-400 line-through dark:bg-neutral-800"
                                }
                              >
                                {t(`admin.access.actions.${action}`)}
                              </span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
