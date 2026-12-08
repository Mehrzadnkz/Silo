// =====================================================================
// Admin/AccountDetail.tsx
// The full profile of one account, and the place where staff act on it.
//
// Every destructive or privileged control on this page is conditional:
//   - "Edit details" / "Access" / "Ban" only when the viewer holds
//     "accounts: write" AND outranks the account (backend rule),
//   - "Delete" only for an account with full access (backend rule),
//   - devices and IP history only when the role grants "can_view_logs".
// If nothing is allowed, the page falls back to a read-only summary.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Cake,
  Contact,
  CreditCard,
  Fingerprint,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/auth";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { pb } from "@/auth/lib/pocketbase";
import { formatDate, parseDevices, parseIpHistory } from "@/lib/accountActivity";
import {
  MODULE_ACTIONS,
  canManageAccount,
  normalizeModulePermissions,
} from "@/lib/permissions";
import {
  getAccount,
  deleteAccount,
  setAccountBan,
} from "@/services/accounts.service";
import {
  getAccountName,
  listRoles,
  listSubscriptionsForAccount,
  listVpnConfigsForAccount,
  type AdminAccount,
  type AdminRole,
  type AdminSubscription,
  type AdminVpnConfig,
} from "@/services/admin.service";
import { getPersonByAccount, type Person } from "@/services/persons.service";
import { listUserTickets, type Ticket } from "@/services/tickets.service";
import { TicketStatusBadge } from "@/components/admin/TicketBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AccountIdentityDialog from "@/components/admin/account/AccountIdentityDialog";
import AccountAccessDialog from "@/components/admin/account/AccountAccessDialog";

// A label / value pair used in every summary grid of the page.
function DetailRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-neutral-500 uppercase">
        {Icon && <Icon className="size-3" />}
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm text-neutral-800 dark:text-neutral-100">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function AdminAccountDetail() {
  const { id = "" } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hasAccess, canViewLogs, permissions } = usePermissions();

  const [account, setAccount] = useState<AdminAccount | null>(null);
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [person, setPerson] = useState<Person | null>(null);
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [vpnConfigs, setVpnConfigs] = useState<AdminVpnConfig[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<"ban" | "delete" | null>(null);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  // Bumping this key re-runs the loader below (retry button).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const load = async () => {
      try {
        const [
          accountData,
          roleList,
          personData,
          subscriptionData,
          vpnData,
          ticketData,
        ] = await Promise.all([
          getAccount(id),
          listRoles(),
          getPersonByAccount(id).catch(() => null),
          listSubscriptionsForAccount(id).catch(() => []),
          listVpnConfigsForAccount(id).catch(() => []),
          listUserTickets(id).catch(() => []),
        ]);

        if (!active) return;
        setAccount(accountData);
        setRoles(roleList);
        setPerson(personData);
        setSubscriptions(subscriptionData);
        setVpnConfigs(vpnData);
        setTickets(ticketData);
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
  }, [id, reloadKey]);

  const reload = () => {
    setLoading(true);
    setFailed(false);
    setReloadKey((key) => key + 1);
  };

  // Permissions granted by the role currently assigned to the account.
  const effectiveRolePermissions = useMemo(() => {
    const role = roles.find((item) => item.id === account?.role);
    return normalizeModulePermissions(role?.module_permissions);
  }, [roles, account?.role]);

  const overrides = useMemo(
    () =>
      normalizeModulePermissions(
        account?.permissions_overrides?.module_permissions,
      ),
    [account?.permissions_overrides],
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-44 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-neutral-200 lg:col-span-2 dark:bg-neutral-800" />
          <div className="h-64 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    );
  }

  if (failed || !account) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600 dark:text-red-400">
          {t("admin.accountDetail.loadError")}
        </p>
        <Button variant="outline" onClick={() => reload()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  const roleName = account.expand?.role?.name ?? "—";
  const targetRank = account.expand?.role?.rank ?? 0;
  const isSelf = user?.id === account.id;

  const canManage =
    hasAccess("accounts", "write") &&
    canManageAccount({
      viewerRank: permissions.rank,
      viewerFullAccess: permissions.full_access,
      targetRank,
      isSelf,
    });

  // The delete rule on the backend is `@request.auth.full_access = true`.
  const canDelete =
    hasAccess("accounts", "delete") && permissions.full_access && !isSelf;

  const devices = parseDevices(account.devices);
  const ipHistory = parseIpHistory(account.ip_history);

  const avatarUrl = account.avatar
    ? `${pb.baseUrl}/api/files/accounts/${account.id}/${account.avatar}`
    : undefined;

  const handleBanToggle = async () => {
    setBusy("ban");
    try {
      const updated = await setAccountBan(account.id, !account.ban);
      setAccount((current) => (current ? { ...current, ...updated } : current));
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t("admin.accountDetail.deleteConfirm", { name: getAccountName(account) })))
      return;

    setBusy("delete");
    try {
      await deleteAccount(account.id);
      navigate("/admin/accounts", { replace: true });
    } catch {
      setBusy(null);
      setFailed(true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5"
          render={<Link to="/admin/accounts" />}
        >
          <ArrowLeft className="size-4" />
          {t("admin.accountDetail.back")}
        </Button>
      </div>

      {/* ------------------------- Identity header ------------------------ */}
      <Card>
        <CardContent className="flex flex-wrap items-start justify-between gap-4 pt-1">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar size="lg" className="size-14">
              {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
              <AvatarFallback className="text-lg">
                {getAccountName(account).slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-neutral-900 dark:text-neutral-50">
                {getAccountName(account)}
              </h2>
              <p className="truncate text-sm text-neutral-500" dir="ltr">
                {account.email || account.phone_number || account.id}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary">
                  <ShieldCheck />
                  {roleName}
                  {targetRank ? ` · ${targetRank}` : ""}
                </Badge>

                {account.verified ? (
                  <Badge variant="outline">{t("admin.accountDetail.verified")}</Badge>
                ) : (
                  <Badge variant="outline">{t("admin.accountDetail.unverified")}</Badge>
                )}

                {account.ban && (
                  <Badge variant="destructive">
                    <ShieldAlert />
                    {t("admin.accountDetail.banned")}
                  </Badge>
                )}

                {account.expand?.role?.is_founder && (
                  <Badge variant="secondary">{t("admin.roles.founder")}</Badge>
                )}
                {account.expand?.role?.can_view_logs && (
                  <Badge variant="ghost">{t("admin.accountDetail.logsAllowed")}</Badge>
                )}
                {isSelf && <Badge variant="ghost">{t("admin.accountDetail.you")}</Badge>}
              </div>
            </div>
          </div>

          {/* Privileged controls - rendered only when they would succeed. */}
          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <>
                <Button variant="outline" size="sm" onClick={() => setIdentityOpen(true)}>
                  <Pencil />
                  {t("admin.accountDetail.edit")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setAccessOpen(true)}>
                  <ShieldCheck />
                  {t("admin.accountDetail.access")}
                </Button>
                <Button
                  variant={account.ban ? "secondary" : "destructive"}
                  size="sm"
                  disabled={busy === "ban"}
                  onClick={() => void handleBanToggle()}
                >
                  <ShieldAlert />
                  {account.ban
                    ? t("admin.accounts.unban")
                    : t("admin.accounts.ban")}
                </Button>
              </>
            )}

            {canDelete && (
              <Button
                variant="destructive"
                size="sm"
                disabled={busy === "delete"}
                onClick={() => void handleDelete()}
              >
                <Trash2 />
                {t("admin.accountDetail.delete")}
              </Button>
            )}
          </div>
        </CardContent>

        {!canManage && (
          <>
            <Separator />
            <p className="px-4 pb-1 text-xs text-neutral-500">
              {isSelf
                ? t("admin.accountDetail.selfNote")
                : t("admin.accountDetail.readOnly")}
            </p>
          </>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* --------------------------- Details -------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.accountDetail.detailsTitle")}</CardTitle>
              <CardDescription>
                {t("admin.accountDetail.detailsSubtitle")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
                <DetailRow
                  label={t("admin.accountDetail.username")}
                  value={account.username}
                  icon={UserRound}
                />
                <DetailRow
                  label={t("admin.accountDetail.email")}
                  value={
                    <span dir="ltr" className="block truncate">
                      {account.email}
                    </span>
                  }
                  icon={Mail}
                />
                <DetailRow
                  label={t("admin.accountDetail.phone")}
                  value={
                    <span dir="ltr" className="block truncate">
                      {account.phone_number}
                    </span>
                  }
                  icon={Phone}
                />
                <DetailRow
                  label={t("admin.accountDetail.firstName")}
                  value={account.first_name}
                />
                <DetailRow
                  label={t("admin.accountDetail.lastName")}
                  value={account.last_name}
                />
                <DetailRow
                  label={t("admin.accountDetail.accountId")}
                  value={<code className="text-xs">{account.id}</code>}
                  icon={Fingerprint}
                />
                <DetailRow
                  label={t("admin.accountDetail.created")}
                  value={formatDate(account.created, locale)}
                />
                <DetailRow
                  label={t("admin.accountDetail.updated")}
                  value={formatDate(account.updated, locale)}
                />
                <DetailRow
                  label={t("admin.accountDetail.status")}
                  value={
                    account.status
                      ? t("admin.accountDetail.online")
                      : t("admin.accountDetail.offline")
                  }
                />
              </dl>
            </CardContent>
          </Card>

          {/* ---------------------------- Access -------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.access.title")}</CardTitle>
              <CardDescription>
                {t("admin.access.subtitle", { role: roleName })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={account.expand?.role?.full_access ? "default" : "outline"}>
                  {account.expand?.role?.full_access
                    ? t("admin.roles.fullAccess")
                    : t("admin.access.roleBased")}
                </Badge>
                <Badge variant="ghost">
                  {t("admin.access.rank", { rank: targetRank })}
                </Badge>
              </div>

              <div className="overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
                {Object.keys(effectiveRolePermissions).length === 0 ? (
                  <p className="p-3 text-xs text-neutral-500">
                    {t("admin.roles.noModules")}
                  </p>
                ) : (
                  <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {Object.entries(effectiveRolePermissions).map(
                      ([module, actions]) => {
                        const override = overrides[module];
                        return (
                          <li
                            key={module}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                          >
                            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-200">
                              {module}
                              {override && (
                                <span className="ms-1.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                  {t("admin.accountDetail.overrideBadge")}
                                </span>
                              )}
                            </span>
                            <span className="flex gap-1">
                              {MODULE_ACTIONS.map((action) => (
                                <span
                                  key={action}
                                  className={
                                    (override ?? actions).includes(action)
                                      ? "rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                      : "rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-400 line-through dark:bg-neutral-800"
                                  }
                                >
                                  {t(`admin.access.actions.${action}`)}
                                </span>
                              ))}
                            </span>
                          </li>
                        );
                      },
                    )}
                  </ul>
                )}
              </div>

              {Object.keys(overrides).length > 0 && (
                <p className="text-xs text-neutral-500">
                  {t("admin.accountDetail.overridesCount", {
                    count: Object.keys(overrides).length,
                  })}
                </p>
              )}
            </CardContent>
          </Card>

          {/* --------------------------- Person --------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Contact className="size-4 text-neutral-400" />
                {t("admin.accountDetail.personTitle")}
              </CardTitle>
              <CardDescription>
                {t("admin.accountDetail.personSubtitle")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {person ? (
                <div className="space-y-3">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                    <DetailRow
                      label={t("admin.persons.name")}
                      value={`${person.first_name ?? ""} ${person.last_name ?? ""}`.trim()}
                    />
                    <DetailRow
                      label={t("admin.persons.fatherName")}
                      value={person.father_name}
                    />
                    <DetailRow
                      label={t("admin.personDetail.motherName")}
                      value={person.mother_name}
                    />
                    <DetailRow
                      label={t("admin.personDetail.nationalId")}
                      value={person.notinal_id}
                      icon={Fingerprint}
                    />
                    <DetailRow
                      label={t("admin.persons.birthday")}
                      value={formatDate(person.birthday, locale)}
                      icon={Cake}
                    />
                    <DetailRow
                      label={t("admin.personDetail.gender")}
                      value={
                        person.gender
                          ? t(`admin.personDetail.genders.${person.gender}`)
                          : undefined
                      }
                    />
                    <DetailRow
                      label={t("admin.persons.nationality")}
                      value={person.nationality}
                      icon={Globe}
                    />
                    <DetailRow
                      label={t("admin.personDetail.religion")}
                      value={
                        person.religion
                          ? t(`admin.personDetail.religions.${person.religion}`)
                          : undefined
                      }
                    />
                    <DetailRow
                      label={t("admin.personDetail.bloodType")}
                      value={person.blood_type}
                    />
                  </dl>

                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link to={`/admin/persons/${person.id}`} />}
                  >
                    {t("admin.accountDetail.openPerson")}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-neutral-300 p-4 dark:border-neutral-700">
                  <p className="text-xs text-neutral-500">
                    {t("admin.accountDetail.noPerson")}
                  </p>
                  {hasAccess("persons", "write") && (
                    <Button
                      variant="outline"
                      size="sm"
                      render={
                        <Link to={`/admin/persons/new?account=${account.id}`} />
                      }
                    >
                      {t("admin.accountDetail.createPerson")}
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ----------------------- Right hand column ---------------------- */}
        <div className="space-y-4">
          {/* Activity is gated by can_view_logs. */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {canViewLogs ? (
                  <MapPin className="size-4 text-neutral-400" />
                ) : (
                  <ShieldOff className="size-4 text-neutral-400" />
                )}
                {t("admin.logs.title")}
              </CardTitle>
              <CardDescription>
                {canViewLogs
                  ? t("admin.logs.subtitle")
                  : t("admin.logs.noPermission")}
              </CardDescription>
            </CardHeader>

            {canViewLogs && (
              <CardContent className="space-y-4">
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                    {t("admin.logs.devices")}
                  </p>
                  {devices.length === 0 ? (
                    <p className="text-xs text-neutral-500">
                      {t("dashboard.noDevices")}
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {devices.slice(0, 5).map((device, index) => (
                        <li
                          key={`${device.ip}-${index}`}
                          className="rounded-lg bg-neutral-50 px-2.5 py-2 text-xs dark:bg-neutral-900"
                        >
                          <p className="font-medium text-neutral-800 dark:text-neutral-100">
                            {device.os} · {device.browser}
                          </p>
                          <p className="text-neutral-500" dir="ltr">
                            {device.ip}
                            {device.location ? ` — ${device.location}` : ""}
                          </p>
                          <p className="text-[11px] text-neutral-400">
                            {formatDate(device.last_seen, locale)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <Separator />

                <div>
                  <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                    {t("dashboard.ipHistory")}
                  </p>
                  {ipHistory.length === 0 ? (
                    <p className="text-xs text-neutral-500">
                      {t("admin.logs.noIpHistory")}
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {ipHistory.slice(0, 6).map(([ip, count]) => (
                        <li
                          key={ip}
                          className="flex items-center justify-between text-xs"
                        >
                          <code dir="ltr" className="text-neutral-600 dark:text-neutral-300">
                            {ip}
                          </code>
                          <span className="text-neutral-400">
                            {t("dashboard.logins")}: {count}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            )}
          </Card>

          {/* Related records owned by this account. */}
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.accountDetail.relatedTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                  <CreditCard className="size-3" />
                  {t("admin.overview.subscriptions")}
                </p>
                {subscriptions.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    {t("settings.noActiveSubscription")}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {subscriptions.slice(0, 3).map((subscription) => (
                      <li
                        key={subscription.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate">
                          {subscription.plan || t("dashboard.subscription")}
                        </span>
                        <Badge
                          variant={subscription.is_active ? "default" : "outline"}
                        >
                          {subscription.is_active
                            ? t("admin.vpn.active")
                            : t("admin.vpn.inactive")}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Separator />

              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                  <Globe className="size-3" />
                  {t("admin.overview.vpnConfigs")}
                </p>
                {vpnConfigs.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    {t("admin.vpn.empty")}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {vpnConfigs.slice(0, 3).map((config) => (
                      <li
                        key={config.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate">{config.config_name}</span>
                        <Badge variant={config.is_active ? "default" : "outline"}>
                          {config.is_active
                            ? t("admin.vpn.active")
                            : t("admin.vpn.inactive")}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Separator />

              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                  <Contact className="size-3" />
                  {t("admin.nav.tickets")}
                </p>
                {tickets.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    {t("admin.tickets.emptyAll")}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {tickets.slice(0, 3).map((ticket) => (
                      <li
                        key={ticket.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <Link
                          to="/admin/tickets"
                          className="truncate hover:underline"
                        >
                          {ticket.subject}
                        </Link>
                        <TicketStatusBadge
                          status={ticket.status}
                          label={t(`admin.tickets.status.${ticket.status}`)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {canManage && (
        <>
          <AccountIdentityDialog
            account={account}
            open={identityOpen}
            onOpenChange={setIdentityOpen}
            onSaved={(updated) =>
              setAccount((current) => (current ? { ...current, ...updated } : current))
            }
          />
          <AccountAccessDialog
            account={account}
            roles={roles}
            open={accessOpen}
            onOpenChange={setAccessOpen}
            onSaved={(updated) =>
              setAccount((current) => (current ? { ...current, ...updated } : current))
            }
          />
        </>
      )}
    </div>
  );
}
