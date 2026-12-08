// =====================================================================
// ModuleGuard.tsx
// Protects a single admin route. The sidebar already hides modules the
// account cannot read, but a bookmark can still point at one, so the
// page itself refuses to render without the "read" permission.
// =====================================================================
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ShieldOff } from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { Button } from "@/components/ui/button";

interface Props {
  /** Permission key of the module, e.g. "accounts". */
  module: string;
  children: React.ReactNode;
}

export default function ModuleGuard({ module, children }: Props) {
  const { hasAccess, loading } = usePermissions();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="h-40 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
    );
  }

  if (!hasAccess(module, "read")) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center dark:border-neutral-700 dark:bg-neutral-950/50">
        <ShieldOff className="size-8 text-neutral-400" />
        <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
          {t("admin.noModuleAccess")}
        </p>
        <p className="max-w-sm text-xs text-neutral-500">
          {t("admin.noModuleAccessHint", { module })}
        </p>
        <Button variant="outline" size="sm" render={<Link to="/admin" />}>
          {t("admin.nav.overview")}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
