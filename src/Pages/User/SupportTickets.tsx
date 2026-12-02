// =====================================================================
// SupportTickets.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { LifeBuoy, Plus, X, Edit, Eye } from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  created: string;
}

export default function SupportTickets() {
  const { t } = useTranslation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [viewingTicket, setViewingTicket] = useState<Ticket | null>(null);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    setLoading(true);
    try {
      await pb.collection("tickets").update(editingTicket.id, {
        subject,
        message,
      });
      setEditingTicket(null);
      fetchTickets();
    } catch {
      alert(t("errors.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (ticket: Ticket) => {
    setEditingTicket(ticket);
    setSubject(ticket.subject);
    setMessage(ticket.message);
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
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <ul className="space-y-4">
          {tickets.map((ticket) => (
            <li
              key={ticket.id}
              className="flex items-center justify-between border-b pb-3 last:border-0 dark:border-neutral-800"
            >
              <div>
                <h3 className="font-semibold">{ticket.subject}</h3>
                <p className="text-xs text-neutral-500">
                  {ticket.status} · {new Date(ticket.created).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewingTicket(ticket)}
                  className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  <Eye className="size-4" />
                </button>
                <button
                  onClick={() => openEdit(ticket)}
                  className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Edit className="size-4" />
                </button>
              </div>
            </li>
          ))}
          {tickets.length === 0 && (
            <div className="flex items-center gap-2 text-neutral-500">
              <LifeBuoy className="size-5" />
              <p>{t("settings.supportEmpty")}</p>
            </div>
          )}
        </ul>
      </div>

      {/* Create Modal */}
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

      {/* Edit Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("settings.editTicket")}</h2>
              <button
                onClick={() => setEditingTicket(null)}
                className="text-neutral-500"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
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

      {/* View Modal */}
      {viewingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{viewingTicket.subject}</h2>
              <button
                onClick={() => setViewingTicket(null)}
                className="text-neutral-500"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {viewingTicket.message}
            </p>
            <p className="mt-4 text-xs text-neutral-400">
              {new Date(viewingTicket.created).toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
