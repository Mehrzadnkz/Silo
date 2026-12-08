// =====================================================================
// Admin/Accounts.tsx
// The account index. Row level actions are limited to what the viewer is
// actually allowed to do: banning needs "accounts: write" plus a higher
// rank than the target, everything else happens on the detail page.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ChevronRight,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { useAuth } from "@/auth";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { canManageAccount } from "@/lib/permissions";
import { formatDate } from "@/lib/accountActivity";
import { pb } from "@/auth/lib/pocketbase";
import { setAccountBan } from "@/services/accounts.service";
import {
  getAccountName,
  listAccounts,
  type AdminAccount,
} from "@/services/admin.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminAccounts() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { hasAccess, permissions } = usePermissions();

  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  // Bumping this key re-runs the effect below (used by the retry button).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const accountList = await listAccounts();
        if (!active) return;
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
  }, [reloadKey]);

  const reload = () => {
    setLoading(true);
    setFailed(false);
    setReloadKey((key) => key + 1);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return accounts;

    return accounts.filter((account) =>
      [
        account.username,
        account.first_name,
        account.last_name,
        account.email,
        account.phone_number,
        account.expand?.role?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [accounts, query]);

  // A staff member can only ban accounts below their own rank.
  const canBan = (account: AdminAccount): boolean =>
    hasAccess("accounts", "write") &&
    canManageAccount({
      viewerRank: permissions.rank,
      viewerFullAccess: permissions.full_access,
      targetRank: account.expand?.role?.rank ?? 0,
      isSelf: user?.id === account.id,
    });

  const handleBanToggle = async (account: AdminAccount) => {
    const nextBan = !account.ban;

    if (
      nextBan &&
      !window.confirm(
        t("admin.accounts.banConfirm", { name: getAccountName(account) }),
      )
    ) {
      return;
    }

    setBusyId(account.id);
    try {
      const updated = await setAccountBan(account.id, nextBan);
      setAccounts((current) =>
        current.map((item) =>
          item.id === account.id ? { ...item, ...updated } : item,
        ),
      );
    } catch {
      setFailed(true);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
            {t("admin.accounts.title")}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {t("admin.accounts.subtitle")}
          </p>
        </div>
        <p className="text-xs text-neutral-500">
          {t("admin.accounts.total")}: <strong>{accounts.length}</strong>
        </p>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("admin.accounts.searchPlaceholder")}
          aria-label={t("admin.accounts.searchPlaceholder")}
          className="h-9 rounded-lg ps-9"
        />
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-foreground/10 dark:bg-neutral-950/60">
        {loading ? (
          <div className="space-y-2 p-4" aria-hidden="true">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-11 animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800/60"
              />
            ))}
          </div>
        ) : failed ? (
          <div className="space-y-2 p-4">
            <p className="text-xs text-red-600 dark:text-red-400">
              {t("admin.accounts.error")}
            </p>
            <Button variant="outline" size="sm" onClick={() => reload()}>
              {t("common.retry")}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-4 text-xs text-neutral-500">
            {t("admin.accounts.empty")}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-4">
                  {t("admin.accounts.account")}
                </TableHead>
                <TableHead>{t("admin.accountDetail.role")}</TableHead>
                <TableHead>{t("admin.accounts.state")}</TableHead>
                <TableHead>{t("admin.accountDetail.created")}</TableHead>
                <TableHead className="pe-4 text-end">
                  {t("admin.accounts.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((account) => {
                const name = getAccountName(account);
                const avatarUrl = account.avatar
                  ? `${pb.baseUrl}/api/files/accounts/${account.id}/${account.avatar}`
                  : undefined;

                return (
                  <TableRow key={account.id}>
                    <TableCell className="ps-4">
                      <Link
                        to={`/admin/accounts/${account.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <Avatar size="sm">
                          {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
                          <AvatarFallback>
                            {name.slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium hover:underline">
                            {name}
                          </span>
                          <span
                            className="block truncate text-[11px] text-neutral-500"
                            dir="ltr"
                          >
                            {account.email ||
                              account.phone_number ||
                              account.id}
                          </span>
                        </span>
                      </Link>
                    </TableCell>

                    <TableCell>
                      {account.expand?.role ? (
                        <Badge variant="outline">
                          {account.expand.role.name}
                          {account.expand.role.rank
                            ? ` · ${account.expand.role.rank}`
                            : ""}
                        </Badge>
                      ) : (
                        <span className="text-xs text-neutral-400">
                          {t("admin.accounts.noRole")}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <span className="flex flex-wrap items-center gap-1">
                        {account.ban ? (
                          <Badge variant="destructive">
                            <ShieldX />
                            {t("admin.accountDetail.banned")}
                          </Badge>
                        ) : account.verified ? (
                          <Badge variant="secondary">
                            <ShieldCheck />
                            {t("admin.accountDetail.verified")}
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            {t("admin.accountDetail.unverified")}
                          </Badge>
                        )}
                        {account.status && (
                          <Badge variant="ghost">
                            {t("admin.accountDetail.online")}
                          </Badge>
                        )}
                      </span>
                    </TableCell>

                    <TableCell className="text-xs text-neutral-500">
                      {formatDate(account.created, locale)}
                    </TableCell>

                    <TableCell className="pe-4 text-end">
                      <span className="inline-flex items-center gap-1.5">
                        {canBan(account) && (
                          <Button
                            variant={account.ban ? "secondary" : "destructive"}
                            size="sm"
                            disabled={busyId === account.id}
                            onClick={() => void handleBanToggle(account)}
                          >
                            <ShieldAlert />
                            {account.ban
                              ? t("admin.accounts.unban")
                              : t("admin.accounts.ban")}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={t("admin.accounts.open")}
                          render={<Link to={`/admin/accounts/${account.id}`} />}
                        >
                          <ChevronRight />
                        </Button>
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
