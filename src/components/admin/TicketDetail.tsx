// =====================================================================
// TicketDetail.tsx
// The right-hand pane of the admin ticket inbox: full message, requester
// record and the status/priority editor.
// The parent renders this with key={ticket.id}, so switching tickets
// remounts the component instead of syncing state in an effect.
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, MessageSquare, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import TicketThread from "@/components/tickets/TicketThread";
import { TicketPriorityBadge, TicketStatusBadge } from "./TicketBadges";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type Ticket,
  type TicketChanges,
  type TicketPriority,
  type TicketStatus,
} from "@/services/tickets.service";

interface Props {
  ticket: Ticket;
  onSave: (id: string, changes: TicketChanges) => Promise<Ticket>;
  onClose?: () => void;
}

export default function TicketDetail({ ticket, onSave, onClose }: Props) {
  const { t, i18n } = useTranslation();

  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [saving, setSaving] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [failed, setFailed] = useState(false);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  const formatDate = (value: string) => {
    const date = new Date(value.replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const requester = ticket.expand?.user;
  const requesterName = requester
    ? `${requester.first_name ?? ""} ${requester.last_name ?? ""}`.trim() ||
      requester.username ||
      requester.id
    : ticket.user;

  const isDirty =
    status !== ticket.status || priority !== ticket.priority;

  const handleSave = async () => {
    setSaving(true);
    setSucceeded(false);
    setFailed(false);

    try {
      await onSave(ticket.id, { status, priority });
      setSucceeded(true);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const statusLabel = (value: TicketStatus) =>
    t(`admin.tickets.status.${value}`);
  const priorityLabel = (value: TicketPriority) =>
    t(`admin.tickets.priority.${value}`);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
      <header className="flex items-start justify-between gap-3 border-b border-neutral-200 p-5 dark:border-neutral-800">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-neutral-400">
            {t("admin.tickets.detailsTitle")} #{ticket.id.slice(0, 8)}
          </p>
          <h2 className="mt-1 text-lg font-semibold break-words">
            {ticket.subject}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TicketStatusBadge
              status={ticket.status}
              label={statusLabel(ticket.status)}
            />
            <TicketPriorityBadge
              priority={ticket.priority}
              label={priorityLabel(ticket.priority)}
            />
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("admin.tickets.close")}
            className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden"
          >
            <X className="size-5" />
          </button>
        )}
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        <section>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
            <User className="size-3.5" />
            {t("admin.tickets.requester")}
          </h3>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-neutral-500">
                {t("admin.tickets.name")}
              </dt>
              <dd className="font-medium break-words">{requesterName}</dd>
            </div>
            {requester?.username && (
              <div>
                <dt className="text-xs text-neutral-500">
                  {t("dashboard.username")}
                </dt>
                <dd className="font-medium break-words">
                  {requester.username}
                </dd>
              </div>
            )}
            {requester?.email && (
              <div>
                <dt className="text-xs text-neutral-500">
                  {t("dashboard.email")}
                </dt>
                <dd className="font-medium break-words" dir="ltr">
                  {requester.email}
                </dd>
              </div>
            )}
            {requester?.phone_number && (
              <div>
                <dt className="text-xs text-neutral-500">
                  {t("dashboard.phone")}
                </dt>
                <dd className="font-medium" dir="ltr">
                  {requester.phone_number}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
            <MessageSquare className="size-3.5" />
            {t("admin.tickets.conversation")}
          </h3>
          <TicketThread ticket={ticket} fromStaff />
        </section>

        <dl className="grid gap-2 text-xs text-neutral-500 sm:grid-cols-2">
          <div>
            <dt>{t("admin.tickets.created")}</dt>
            <dd className="font-medium text-neutral-700 dark:text-neutral-300">
              {formatDate(ticket.created)}
            </dd>
          </div>
          <div>
            <dt>{t("admin.tickets.updated")}</dt>
            <dd className="font-medium text-neutral-700 dark:text-neutral-300">
              {formatDate(ticket.updated)}
            </dd>
          </div>
        </dl>
      </div>

      <footer className="space-y-3 border-t border-neutral-200 p-5 dark:border-neutral-800">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label
              htmlFor={`status-${ticket.id}`}
              className="mb-1.5 text-xs font-medium text-neutral-500"
            >
              {t("admin.tickets.statusLabel")}
            </Label>
            <select
              id={`status-${ticket.id}`}
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as TicketStatus)
              }
              className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-hidden dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {TICKET_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label
              htmlFor={`priority-${ticket.id}`}
              className="mb-1.5 text-xs font-medium text-neutral-500"
            >
              {t("admin.tickets.priorityLabel")}
            </Label>
            <select
              id={`priority-${ticket.id}`}
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TicketPriority)
              }
              className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-hidden dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {TICKET_PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {priorityLabel(value)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="h-10 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {saving ? t("admin.tickets.saving") : t("admin.tickets.save")}
          </Button>

          {succeeded && !isDirty && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400">
              <Check className="size-4" />
              {t("admin.tickets.saved")}
            </span>
          )}

          {failed && (
            <span role="alert" className="text-sm font-medium text-red-600">
              {t("admin.tickets.saveError")}
            </span>
          )}
        </div>
      </footer>
    </article>
  );
}
