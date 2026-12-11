// =====================================================================
// EmailManager.tsx
// Allows users to manage their personal emails.
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import {
  Plus,
  Trash2,
  Edit,
  Mail,
  Lock,
  Link2,
  Eye,
  EyeOff,
} from "lucide-react";

interface ConnectedAccount {
  platform: string;
  username: string;
}

interface UserEmail {
  id: string;
  email_address: string;
  email_password: string;
  provider: string;
  notes: string;
  connected_accounts: ConnectedAccount[];
}

export default function EmailManager() {
  const { t } = useTranslation();
  const [emails, setEmails] = useState<UserEmail[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingEmail, setEditingEmail] = useState<UserEmail | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>(
    {},
  );

  const [emailAddress, setEmailAddress] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [provider, setProvider] = useState("Gmail");
  const [notes, setNotes] = useState("");
  const [connectedAccounts, setConnectedAccounts] = useState<
    ConnectedAccount[]
  >([]);
  const [newPlatform, setNewPlatform] = useState("");
  const [newUsername, setNewUsername] = useState("");

  const fetchEmails = () => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("user_emails")
      .getFullList({ filter: `user = "${userId}"`, sort: "-created" })
      .then((res) => setEmails(res as unknown as UserEmail[]))
      .catch(() => {});
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const resetForm = () => {
    setEmailAddress("");
    setEmailPassword("");
    setProvider("Gmail");
    setNotes("");
    setConnectedAccounts([]);
    setNewPlatform("");
    setNewUsername("");
  };

  const openEdit = (email: UserEmail) => {
    setEditingEmail(email);
    setEmailAddress(email.email_address);
    setEmailPassword(email.email_password || "");
    setProvider(email.provider || "Gmail");
    setNotes(email.notes || "");
    setConnectedAccounts(email.connected_accounts || []);
  };

  const handleAddAccount = () => {
    if (!newPlatform.trim() || !newUsername.trim()) return;
    setConnectedAccounts([
      ...connectedAccounts,
      { platform: newPlatform, username: newUsername },
    ]);
    setNewPlatform("");
    setNewUsername("");
  };

  const handleRemoveAccount = (index: number) => {
    setConnectedAccounts(connectedAccounts.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = pb.authStore.record?.id;
    if (!userId) return;

    const data = {
      user: userId,
      email_address: emailAddress,
      email_password: emailPassword,
      provider,
      notes,
      connected_accounts: connectedAccounts,
    };

    try {
      if (editingEmail) {
        await pb.collection("user_emails").update(editingEmail.id, data);
        setEditingEmail(null);
      } else {
        await pb.collection("user_emails").create(data);
        setIsCreating(false);
      }
      resetForm();
      fetchEmails();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("settings.confirmDelete"))) return;
    try {
      await pb.collection("user_emails").delete(id);
      fetchEmails();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const togglePassword = (id: string) => {
    setShowPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.emails")}</h1>
        <button
          onClick={() => {
            resetForm();
            setIsCreating(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          {t("settings.addEmail")}
        </button>
      </div>

      <div className="space-y-4">
        {emails.map((email) => (
          <div
            key={email.id}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Mail className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{email.email_address}</h3>
                  <p className="text-xs text-neutral-500">{email.provider}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(email)}
                  className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Edit className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(email.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>

            {email.email_password && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-900">
                <Lock className="size-4 text-neutral-500" />
                <span className="text-sm font-mono">
                  {showPasswords[email.id] ? email.email_password : "••••••••"}
                </span>
                <button
                  onClick={() => togglePassword(email.id)}
                  className="ml-auto text-neutral-500 hover:text-neutral-700"
                >
                  {showPasswords[email.id] ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            )}

            {email.connected_accounts &&
              email.connected_accounts.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-neutral-500">
                    {t("settings.connectedAccounts")}
                  </p>
                  <ul className="space-y-2">
                    {email.connected_accounts.map((acc, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-900"
                      >
                        <Link2 className="size-3.5 text-neutral-400" />
                        <span className="text-sm font-medium">
                          {acc.platform}
                        </span>
                        <span className="text-sm text-neutral-500">
                          @{acc.username}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {email.notes && (
              <p className="mt-3 text-sm text-neutral-500">{email.notes}</p>
            )}
          </div>
        ))}
        {emails.length === 0 && (
          <p className="text-center text-sm text-neutral-500">
            {t("settings.noEmails")}
          </p>
        )}
      </div>

      {(isCreating || editingEmail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <h2 className="mb-4 text-lg font-bold">
              {editingEmail ? t("settings.editEmail") : t("settings.addEmail")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("settings.emailAddress")}
                </label>
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.emailPassword")}
                </label>
                <input
                  type="text"
                  value={emailPassword}
                  onChange={(e) => setEmailPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.provider")}
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <option value="Gmail">Gmail</option>
                  <option value="Yahoo">Yahoo</option>
                  <option value="Outlook">Outlook</option>
                  <option value="ProtonMail">ProtonMail</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.connectedAccounts")}
                </label>
                <ul className="mt-2 space-y-2">
                  {connectedAccounts.map((acc, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-800"
                    >
                      <span className="text-sm">
                        {acc.platform} (@{acc.username})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAccount(i)}
                        className="text-red-500"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value)}
                    placeholder={t("settings.platform")}
                    className="flex-1 rounded-lg border border-neutral-300 p-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
                  />
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder={t("settings.username")}
                    className="flex-1 rounded-lg border border-neutral-300 p-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
                  />
                  <button
                    type="button"
                    onClick={handleAddAccount}
                    className="rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.notes")}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingEmail(null);
                    resetForm();
                  }}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold dark:border-neutral-700"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
