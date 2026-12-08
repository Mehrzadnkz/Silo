// =====================================================================
// AccountAccessDialog.tsx
// One place to change what an account may do:
//   - move it to another role,
//   - give it extra (or fewer) permissions than the role grants.
//
// Overrides are stored on the account as permissions_overrides. Any module
// the admin does not touch keeps following the role, so the record stays
// small and a later role change still takes effect.
// =====================================================================
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  MODULE_ACTIONS,
  normalizeModulePermissions,
} from "@/lib/permissions";
import { PERMISSION_MODULES } from "@/config/adminModules";
import {
  setAccountOverrides,
  setAccountRole,
} from "@/services/accounts.service";
import type { AdminAccount, AdminRole } from "@/services/admin.service";
import type {
  ModulePermission,
  ModulePermissions,
} from "@/auth/types/auth";

interface Props {
  account: AdminAccount;
  roles: AdminRole[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (account: AdminAccount) => void;
}

export default function AccountAccessDialog({
  account,
  roles,
  open,
  onOpenChange,
  onSaved,
}: Props) {
  const { t } = useTranslation();

  const [roleId, setRoleId] = useState(account.role ?? "");
  const [overrides, setOverrides] = useState<ModulePermissions>(() => {
    const existing = account.permissions_overrides;
    return normalizeModulePermissions(existing?.module_permissions);
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Permissions of the role that is currently selected in the dialog.
  const rolePermissions = useMemo(() => {
    const role = roles.find((item) => item.id === roleId);
    return normalizeModulePermissions(role?.module_permissions);
  }, [roleId, roles]);

  const roleGrants = (module: string): ModulePermission[] =>
    rolePermissions[module] ?? [];

  /** Effective actions: the override wins, otherwise the role decides. */
  const effective = (module: string): ModulePermission[] =>
    overrides[module] ?? roleGrants(module);

  const toggleAction = (module: string, action: ModulePermission) => {
    setOverrides((current) => {
      const actions = current[module] ?? [...roleGrants(module)];
      const next = actions.includes(action)
        ? actions.filter((item) => item !== action)
        : [...actions, action];

      return { ...current, [module]: next };
    });
  };

  const clearModule = (module: string) => {
    setOverrides((current) => {
      const next = { ...current };
      delete next[module];
      return next;
    });
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);

    try {
      let updated: AdminAccount = account;

      if (roleId && roleId !== account.role) {
        updated = await setAccountRole(account.id, roleId);
      }

      // Only keep modules whose override really differs from the role.
      const cleaned: ModulePermissions = {};
      for (const [module, actions] of Object.entries(overrides)) {
        const base = roleGrants(module);
        const same =
          base.length === actions.length &&
          base.every((action) => actions.includes(action));
        if (!same) cleaned[module] = actions;
      }

      const saved = await setAccountOverrides(account.id, {
        module_permissions: cleaned,
      });

      onSaved({ ...updated, ...saved });
      onOpenChange(false);
    } catch {
      setError(t("admin.accountDetail.accessError"));
    } finally {
      setSaving(false);
    }
  };

  const roleItems = roles.map((role) => ({
    value: role.id,
    label: role.name,
  }));

  // Select.Value takes a render function; it has no "placeholder" prop in
  // this version of Base UI, so the empty state is rendered here.
  const selectedRoleLabel =
    roleItems.find((item) => item.value === roleId)?.label ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("admin.accountDetail.accessTitle")}</DialogTitle>
          <DialogDescription>
            {t("admin.accountDetail.accessSubtitle")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
              {t("admin.accountDetail.role")}
            </p>
            <Select
              items={roleItems}
              value={roleId}
              onValueChange={(value) => setRoleId(String(value ?? ""))}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {(value) => (value ? selectedRoleLabel : t("admin.accounts.noRole"))}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                    {typeof role.rank === "number" && (
                      <span className="text-xs text-neutral-400">
                        {" "}
                        #{role.rank}
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
              {t("admin.accountDetail.overrides")}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOverrides({})}
              className="gap-1.5 text-xs"
            >
              <RotateCcw />
              {t("admin.accountDetail.resetOverrides")}
            </Button>
          </div>

          <div className="space-y-2">
            {PERMISSION_MODULES.map((module) => {
              const Icon = module.icon;
              const granted = effective(module.key);
              const isOverridden = Boolean(overrides[module.key]);

              return (
                <div
                  key={module.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2 dark:border-neutral-800"
                >
                  <div className="flex min-w-40 items-center gap-2">
                    <Icon className="size-3.5 text-neutral-400" />
                    <span className="text-xs font-medium">
                      {t(module.labelKey)}
                    </span>
                    {isOverridden && (
                      <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                        {t("admin.accountDetail.overrideBadge")}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {MODULE_ACTIONS.map((action) => {
                      const active = granted.includes(action);
                      return (
                        <Button
                          key={action}
                          type="button"
                          variant={active ? "default" : "outline"}
                          size="xs"
                          aria-pressed={active}
                          onClick={() => toggleAction(module.key, action)}
                          className="h-6 px-2 text-[11px]"
                        >
                          {t(`admin.access.actions.${action}`)}
                        </Button>
                      );
                    })}

                    {isOverridden && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => clearModule(module.key)}
                        aria-label={t("admin.accountDetail.inheritModule")}
                        title={t("admin.accountDetail.inheritModule")}
                      >
                        <RotateCcw />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={() => void handleSubmit()} disabled={saving}>
            {saving ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
