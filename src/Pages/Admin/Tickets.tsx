// =====================================================================
// Admin/Tickets.tsx
// Ticket inbox for staff: every ticket in one list, filtered by status,
// priority and free text, with the selected ticket opened beside it.
// =====================================================================
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  Inbox,
  RefreshCw,
  Search,
  Ticket as TicketIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminTickets } from "@/hooks/useAdminTickets";
import { TicketPriorityBadge, TicketStatusBadge } from "@/components/admin/TicketBadges";
import TicketDetail from "@/components/admin/TicketDetail";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  getRequesterName,
  type TicketPriority,
  type TicketStatus,
} from "@/services/tickets.service";

type StatusFilter = TicketStatus | "all";
type PriorityFilter = TicketPriority | "all";

export default function AdminTickets() {
  const { t, i18n } = useTranslation();
  const { tickets, loading, failed, refresh, saveTicket } = useAdminTickets();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  const formatDate = (value: string) => {
    const date = new Date(value.replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      all: tickets.length,
      open: 0,
      in_progress: 0,
      close: 0,
    };

    for (const ticket of tickets) {
      result[ticket.status] += 1;
    }

    return result;
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return tickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
      if (priorityFilter !== "all" && ticket.priority !== priorityFilter) {
        return false;
      }
      if (!needle) return true;

      const requester = ticket.expand?.user;
      const haystack = [
        ticket.subject,
        ticket.message,
        requester?.username,
        requester?.first_name,
        requester?.last_name,
        requester?.email,
        requester?.phone_number,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(needle);
    });
  }, [tickets, query, statusFilter, priorityFilter]);

  const selectedTicket =
    tickets.find((ticket) => ticket.id === selectedId) ?? null;

  const statusFilters: { value: StatusFilter; label: string }[] = [
    { value: "all", label: t("admin.tickets.all") },
    ...TICKET_STATUSES.map((value) => ({
      value: value as StatusFilter,
      label: t(`admin.tickets.status.${value}`),
    })),
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("admin.tickets.title")}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {t("admin.tickets.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-end">
            <p className="text-xs text-neutral-500">
              {t("admin.tickets.totalTickets")}
            </p>
            <p className="text-lg font-bold">{tickets.length}</p>
          </div>
          <Button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="h-9 gap-2 rounded-xl border border-neutral-300 bg-white px-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />
            {t("admin.tickets.refresh")}
          </Button>
        </div>
      </header>

      {/* Status summary: also acts as the status filter */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statusFilters.map(({ value, label }) => {
          const isActive = statusFilter === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              aria-pressed={isActive}
              className={`rounded-2xl border p-4 text-start transition-colors ${
                isActive
                  ? "border-blue-500 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-900/20"
                  : "border-neutral-200 bg-white hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950/50 dark:hover:bg-neutral-900"
              }`}
            >
              <p className="text-xs font-medium text-neutral-500">{label}</p>
              <p className="mt-1 text-2xl font-bold">{counts[value]}</p>
            </button>
          );
        })}
      </div>

      {/* Search + priority filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("admin.tickets.searchPlaceholder")}
            aria-label={t("admin.tickets.searchPlaceholder")}
            className="h-10 rounded-xl border-neutral-300 ps-9 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="ticket-priority-filter"
            className="text-sm text-neutral-500"
          >
            {t("admin.tickets.priorityLabel")}
          </label>
          <select
            id="ticket-priority-filter"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value as PriorityFilter)
            }
            className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-hidden dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          >
            <option value="all">{t("admin.tickets.all")}</option>
            {TICKET_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {t(`admin.tickets.priority.${value}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Ticket list */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
          {loading ? (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {[0, 1, 2, 3].map((row) => (
                <li key={row} className="space-y-2 px-5 py-4">
                  <div className="h-3.5 w-1/2 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800/60" />
                </li>
              ))}
            </ul>
          ) : failed ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <AlertTriangle className="size-8 text-red-500" />
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                {t("admin.tickets.loadError")}
              </p>
              <Button
                type="button"
                onClick={refresh}
                className="h-9 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {t("admin.tickets.retry")}
              </Button>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-10 text-center text-neutral-500">
              <Inbox className="size-8" />
              <p className="text-sm">
                {tickets.length === 0
                  ? t("admin.tickets.emptyAll")
                  : t("admin.tickets.emptyFiltered")}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredTickets.map((ticket) => {
                const isSelected = ticket.id === selectedId;

                return (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(ticket.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={`flex w-full items-start justify-between gap-3 px-5 py-4 text-start transition-colors ${
                        isSelected
                          ? "bg-blue-50 dark:bg-blue-900/20"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {ticket.subject}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-neutral-500">
                          {getRequesterName(ticket)}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <TicketStatusBadge
                            status={ticket.status}
                            label={t(`admin.tickets.status.${ticket.status}`)}
                          />
                          <TicketPriorityBadge
                            priority={ticket.priority}
                            label={t(
                              `admin.tickets.priority.${ticket.priority}`,
                            )}
                          />
                          <span className="text-xs text-neutral-400">
                            {formatDate(ticket.created)}
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail pane (desktop) */}
        <aside className="hidden lg:block">
          {selectedTicket ? (
            <TicketDetail
              key={selectedTicket.id}
              ticket={selectedTicket}
              onSave={saveTicket}
            />
          ) : (
            <div className="flex h-full min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-neutral-500 dark:border-neutral-700">
              <TicketIcon className="size-8" />
              <p className="text-sm">{t("admin.tickets.selectPrompt")}</p>
            </div>
          )}
        </aside>
      </div>

      {/* Detail pane (mobile) */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50 p-3 lg:hidden">
          <div className="max-h-[90dvh] w-full">
            <TicketDetail
              key={selectedTicket.id}
              ticket={selectedTicket}
              onSave={saveTicket}
              onClose={() => setSelectedId(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
