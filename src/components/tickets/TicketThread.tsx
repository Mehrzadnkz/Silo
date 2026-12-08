// =====================================================================
// TicketThread.tsx
// The conversation of one ticket: the original request followed by every
// answer, from the client or from staff, plus the reply box.
// Used by the user's Support page and by the admin ticket pane, so both
// sides see and write in the same thread.
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createTicketMessage,
  listTicketMessages,
  type Ticket,
  type TicketMessage,
} from "@/services/tickets.service";

interface Props {
  ticket: Ticket;
  // true in the admin pane: replies are saved with from_staff.
  fromStaff?: boolean;
  className?: string;
}

function formatTimestamp(value: string, locale: string): string {
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export default function TicketThread({
  ticket,
  fromStaff = false,
  className,
}: Props) {
  const { t, i18n } = useTranslation();

  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const items = await listTicketMessages(ticket.id);
        if (!active) return;
        setMessages(items);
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
  }, [ticket.id]);

  const handleSend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = body.trim();
    if (!text || sending) return;

    setSending(true);
    setSendFailed(false);

    try {
      const created = await createTicketMessage(ticket, text, fromStaff);
      setMessages((current) => [...current, created]);
      setBody("");
    } catch {
      setSendFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={className}>
      <div className="space-y-3">
        {/* The request itself is stored on the ticket. */}
        <article className="max-w-[85%] rounded-2xl rounded-ss-sm bg-neutral-100 px-4 py-3 text-sm dark:bg-neutral-900">
          <p className="mb-1 text-xs font-semibold text-neutral-500">
            {t("tickets.requester")}
            <span className="ms-2 font-normal">
              {formatTimestamp(ticket.created, locale)}
            </span>
          </p>
          <p className="whitespace-pre-wrap text-neutral-800 dark:text-neutral-200">
            {ticket.message}
          </p>
        </article>

        {loading ? (
          <div className="space-y-2" aria-hidden="true">
            <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800/60" />
            <div className="ms-auto h-10 w-1/2 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800/60" />
          </div>
        ) : failed ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {t("tickets.threadError")}
          </p>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                message.from_staff
                  ? "ms-auto rounded-se-sm bg-blue-600 text-white"
                  : "rounded-ss-sm bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              }`}
            >
              <p
                className={`mb-1 text-xs font-semibold ${
                  message.from_staff
                    ? "text-blue-100"
                    : "text-neutral-500"
                }`}
              >
                {message.from_staff
                  ? t("tickets.staff")
                  : t("tickets.requester")}
                <span className="ms-2 font-normal">
                  {formatTimestamp(message.created, locale)}
                </span>
              </p>
              <p className="whitespace-pre-wrap">{message.body}</p>
            </article>
          ))
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="mt-4 flex items-end gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800"
      >
        <label className="sr-only" htmlFor={`reply-${ticket.id}`}>
          {t("tickets.replyLabel")}
        </label>
        <textarea
          id={`reply-${ticket.id}`}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={2}
          placeholder={t("tickets.replyPlaceholder")}
          className="min-h-10 w-full resize-y rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-hidden dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
        />
        <Button
          type="submit"
          disabled={sending || !body.trim()}
          className="h-10 gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Send className="size-4" />
          {sending ? t("tickets.sending") : t("tickets.send")}
        </Button>
      </form>

      {sendFailed && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {t("tickets.sendError")}
        </p>
      )}
    </div>
  );
}
