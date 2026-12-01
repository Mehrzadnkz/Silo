// =====================================================================
// EditProfileModal.tsx
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/auth";
import {
  updateProfile,
  setAvatarFromUrl,
  requestEmailChange,
} from "@/auth/services/auth.service";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
}

export default function EditProfileModal({ onClose }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");

  // Avatar state
  const [avatarMode, setAvatarMode] = useState<"file" | "url">("file");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrlInput, setAvatarUrlInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1. First, update the basic info (name, username)
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("username", username);

      // If the user chose to upload a file, append it to the form data
      if (avatarMode === "file" && avatarFile) {
        formData.append("avatar", avatarFile);
      }

      // If the email was changed, request the email change.
      // PocketBase will send a confirmation link to the NEW email.
      if (user?.email !== email.trim() && email.trim() !== "") {
        await requestEmailChange(email.trim());
        alert(t("dashboard.emailChangeRequested"));
      }
      await updateProfile(formData);

      // 2. If the user chose to use a URL, call the custom route
      if (avatarMode === "url" && avatarUrlInput.trim()) {
        if (!user?.id) throw new Error("No user ID");
        await setAvatarFromUrl(user.id, avatarUrlInput.trim());
      }

      onClose(); // Close the modal on success
      window.location.reload(); // Quick way to refresh the dashboard data
    } catch (err) {
      // PocketBase puts field errors in err.response.data
      const pbErrors =
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err as { response?: { data?: Record<string, any> } })?.response
          ?.data ?? {};
      if (pbErrors.username.code) {
        setError(t("errors.usernameTaken"));
      } else if (pbErrors.error === "URL does not point to a valid image") {
        setError(t("errors.invalidImageUrl"));
      } else if (pbErrors.email.code === "validation_not_unique") {
        setError(t("errors.emailTaken"));
      } else {
        setError(t("errors.serverError"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t("dashboard.editProfile")}</h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-800"
          >
            <X className="size-5" />
          </button>
        </div>

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar Selection Mode */}
          <div className="flex gap-4 border-b pb-2 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setAvatarMode("file")}
              className={`text-sm font-semibold ${avatarMode === "file" ? "text-blue-600 border-b-2 border-blue-600" : "text-neutral-500"}`}
            >
              {t("dashboard.uploadFile")}
            </button>
            <button
              type="button"
              onClick={() => setAvatarMode("url")}
              className={`text-sm font-semibold ${avatarMode === "url" ? "text-blue-600 border-b-2 border-blue-600" : "text-neutral-500"}`}
            >
              {t("dashboard.useUrl")}
            </button>
          </div>

          {/* Avatar Input (File or URL) */}
          {avatarMode === "file" ? (
            <div>
              <label className="text-sm font-medium">
                {t("dashboard.avatar")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-sm text-neutral-500 file:mr-4 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
          ) : (
            <div>
              <label className="text-sm font-medium">
                {t("dashboard.imageUrl")}
              </label>
              <input
                type="url"
                value={avatarUrlInput}
                onChange={(e) => setAvatarUrlInput(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                dir="ltr"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium">
              {t("dashboard.firstName")}
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              {t("dashboard.lastName")}
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              {t("dashboard.username")}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              {t("dashboard.email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
              dir="ltr"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? t("common.saving") : t("common.save")}
          </button>
        </form>
      </div>
    </div>
  );
}
