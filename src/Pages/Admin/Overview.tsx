// =====================================================================
// Admin/Overview.tsx
// First screen of the admin panel: totals and the newest tickets.
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Contact,
  CreditCard,
  Globe,
  Mail,
  Ticket as TicketIcon,
  Users,
} from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { getAdminStats, type AdminStats } from "@/services/admin.service";
import { useAdminTickets } from "@/hooks/useAdminTickets";
import { TicketStatusBadge } from "@/components/admin/TicketBadges";
import { getRequesterName } from "@/services/tickets.service";

const EMPTY: AdminStats = {
  accounts: 0,
  persons: 0,
  tickets: 0,
  vpnConfigs: 0,
  subscriptions: 0,
  emails: 0,
};

export default function AdminOverview() {
  const { t } = useTranslation();
  const { hasAccess } = usePermissions();
  const { tickets } = useAdminTickets();

  const [stats, setStats] = useState<AdminStats>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const result = await getAdminStats();
      if (!active) return;
      setStats(result);
      setLoading(false);
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  // Counters are only shown for modules the viewer may read; the rest would
  // return a 403 and confuse the number with a real zero.
  const cards = [
    {
      key: "accounts",
      module: "accounts",
      label: t("admin.overview.accounts"),
      value: stats.accounts,
      to: "/admin/accounts",
      icon: Users,
    },
    {
      key: "persons",
      module: "persons",
      label: t("admin.nav.persons"),
      value: stats.persons,
      to: "/admin/persons",
      icon: Contact,
    },
    {
      key: "tickets",
      module: "tickets",
      label: t("admin.overview.tickets"),
      value: stats.tickets,
      to: "/admin/tickets",
      icon: TicketIcon,
    },
    {
      key: "vpn",
      module: "vpn",
      label: t("admin.overview.vpnConfigs"),
      value: stats.vpnConfigs,
      to: "/admin/vpn",
      icon: Globe,
    },
    {
      key: "emails",
      module: "emails",
      label: t("admin.nav.emails"),
      value: stats.emails,
      to: "/admin/emails",
      icon: Mail,
    },
    {
      key: "subscriptions",
      module: "accounts",
      label: t("admin.overview.subscriptions"),
      value: stats.subscriptions,
      to: "/admin/accounts",
      icon: CreditCard,
    },
  ].filter((card) => hasAccess(card.module, "read"));

  const newest = tickets.slice(0, 5);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("admin.overview.title")}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          {t("admin.overview.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ key, label, value, to, icon: Icon }) => (
          <Link
            key={key}
            to={to}
            className="rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-neutral-800 dark:bg-neutral-950/50 dark:hover:border-blue-500/40 dark:hover:bg-blue-900/10"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-neutral-500">{label}</p>
              <Icon className="size-4 text-neutral-400" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {loading ? "—" : value}
            </p>
          </Link>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="flex items-center justify-between border-b border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="text-sm font-semibold">
            {t("admin.overview.latestTickets")}
          </h2>
          <Link
            to="/admin/tickets"
            className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            {t("admin.overview.openInbox")}
          </Link>
        </div>

        {newest.length === 0 ? (
          <p className="p-5 text-sm text-neutral-500">
            {t("admin.tickets.emptyAll")}
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {newest.map((ticket) => (
              <li
                key={ticket.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {ticket.subject}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {getRequesterName(ticket)}
                  </p>
                </div>
                <TicketStatusBadge
                  status={ticket.status}
                  label={t(`admin.tickets.status.${ticket.status}`)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
