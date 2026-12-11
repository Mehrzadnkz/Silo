import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { Plus, Trash2, Edit, Globe } from "lucide-react";

interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  url: string;
  is_verified: boolean;
}

export default function SocialMedia() {
  const { t } = useTranslation();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SocialAccount | null>(
    null,
  );
  const [platform, setPlatform] = useState("instagram");
  const [handle, setHandle] = useState("");
  const [url, setUrl] = useState("");

  const fetchAccounts = () => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("social_media")
      .getFullList({ filter: `account = "${userId}"`, sort: "-created" })
      .then((res) => setAccounts(res as unknown as SocialAccount[]))
      .catch(() => {});
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const resetForm = () => {
    setPlatform("instagram");
    setHandle("");
    setUrl("");
  };

  const openEdit = (a: SocialAccount) => {
    setEditingAccount(a);
    setPlatform(a.platform);
    setHandle(a.handle);
    setUrl(a.url || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = pb.authStore.record?.id;
    if (!userId) return;

    const data = {
      account: userId,
      platform,
      handle,
      url,
      is_verified: false,
    };

    try {
      if (editingAccount) {
        await pb.collection("social_media").update(editingAccount.id, data);
        setEditingAccount(null);
      } else {
        await pb.collection("social_media").create(data);
        setIsCreating(false);
      }
      resetForm();
      fetchAccounts();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("settings.confirmDelete"))) return;
    try {
      await pb.collection("social_media").delete(id);
      fetchAccounts();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.socialMedia")}</h1>
        <button
          onClick={() => {
            resetForm();
            setIsCreating(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          {t("settings.addSocial")}
        </button>
      </div>

      <div className="space-y-4">
        {accounts.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Globe className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{a.platform}</h3>
                  <p className="text-xs text-neutral-500">@{a.handle}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(a)}
                  className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Edit className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(a.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {accounts.length === 0 && (
          <p className="text-center text-sm text-neutral-500">
            {t("settings.noSocial")}
          </p>
        )}
      </div>

      {(isCreating || editingAccount) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <h2 className="mb-4 text-lg font-bold">
              {editingAccount
                ? t("settings.editSocial")
                : t("settings.addSocial")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("settings.platform")}
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <option value="instagram">Instagram</option>
                  <option value="telegram">Telegram</option>
                  <option value="x">X (Twitter)</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="youtube">YouTube</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.username")}
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.url")}
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingAccount(null);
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
