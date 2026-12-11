// =====================================================================
// SupportTickets.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import {
  LifeBuoy,
  Plus,
  X,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
} from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "close";
  priority: "low" | "medium" | "high";
  created: string;
  user: string;
}

interface TicketMessage {
  id: string;
  body: string;
  author: string;
  from_staff: boolean;
  created: string;
}

export default function SupportTickets() {
  const { t } = useTranslation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch tickets
  const fetchTickets = () => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("tickets")
      .getFullList({ filter: `user = "${userId}"`, sort: "-created" })
      .then((res) => setTickets(res as unknown as Ticket[]))
      .catch(() => {});
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Fetch messages when a ticket is selected
  useEffect(() => {
    if (!selectedTicket) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        const res = await pb.collection("ticket_messages").getFullList({
          filter: `ticket = "${selectedTicket.id}"`,
          sort: "created",
        });
        setMessages(res as unknown as TicketMessage[]);
      } catch {
        setMessages([]);
      }
    };
    void fetchMessages();
  }, [selectedTicket]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userId = pb.authStore.record?.id;
      await pb.collection("tickets").create({
        user: userId,
        subject,
        message,
        status: "open",
        priority: "medium",
      });
      setSubject("");
      setMessage("");
      setIsCreating(false);
      fetchTickets();
    } catch {
      alert(t("errors.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !newMessage.trim()) return;
    try {
      const userId = pb.authStore.record?.id;
      await pb.collection("ticket_messages").create({
        ticket: selectedTicket.id,
        user: selectedTicket.user,
        author: userId,
        body: newMessage,
        from_staff: false,
      });
      setNewMessage("");
      // Refresh messages
      const res = await pb.collection("ticket_messages").getFullList({
        filter: `ticket = "${selectedTicket.id}"`,
        sort: "created",
      });
      setMessages(res as unknown as TicketMessage[]);
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            <AlertCircle className="size-3" />
            {t("settings.ticketStatus.open")}
          </span>
        );
      case "in_progress":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            <Clock className="size-3" />
            {t("settings.ticketStatus.inProgress")}
          </span>
        );
      case "close":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle2 className="size-3" />
            {t("settings.ticketStatus.closed")}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("settings.supportTitle")}</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          {t("settings.newTicket")}
        </button>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {tickets.map((ticket) => (
          <button
            key={ticket.id}
            onClick={() => setSelectedTicket(ticket)}
            className="w-full rounded-xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950/50 dark:hover:bg-neutral-900"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="size-5 text-blue-500" />
                <div>
                  <p className="font-semibold">{ticket.subject}</p>
                  <p className="text-xs text-neutral-500">
                    {new Date(ticket.created).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(ticket.status)}
              </div>
            </div>
          </button>
        ))}
        {tickets.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10 text-neutral-500">
            <LifeBuoy className="size-10" />
            <p>{t("settings.supportEmpty")}</p>
          </div>
        )}
      </div>

      {/* Ticket Detail View */}
      {selectedTicket && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="mb-4 flex items-center justify-between border-b pb-4 dark:border-neutral-800">
            <div>
              <h2 className="text-lg font-bold">{selectedTicket.subject}</h2>
              <p className="text-xs text-neutral-500">
                {new Date(selectedTicket.created).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(selectedTicket.status)}
              <button
                onClick={() => setSelectedTicket(null)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="mb-6 max-h-96 space-y-4 overflow-y-auto">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.from_staff ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${msg.from_staff ? "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200" : "bg-blue-600 text-white"}`}
                >
                  <p>{msg.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${msg.from_staff ? "text-neutral-500" : "text-blue-200"}`}
                  >
                    {new Date(msg.created).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input (only if ticket is not closed) */}
          {selectedTicket.status !== "close" ? (
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={t("settings.typeMessage")}
                className="flex-1 rounded-xl border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Send className="size-4" />
                {t("settings.send")}
              </button>
            </form>
          ) : (
            <p className="text-center text-sm text-neutral-500">
              {t("settings.ticketClosedMessage")}
            </p>
          )}
        </div>
      )}

      {/* Create Ticket Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("settings.newTicket")}</h2>
              <button
                onClick={() => setIsCreating(false)}
                className="text-neutral-500"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("settings.subject")}
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.message")}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  rows={4}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? t("common.saving") : t("common.save")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
