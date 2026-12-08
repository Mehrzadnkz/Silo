// @Cspell:disable
// =====================================================================
// Dashboard.tsx
// =====================================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/auth";
import { getFullProfile } from "@/auth/services/auth.service";
import { listUserTickets } from "@/services/tickets.service";
import { mapUser } from "@/auth/lib/mapUser";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { pb } from "@/auth/lib/pocketbase";
import { User, Activity, Clock, Ticket } from "lucide-react";
import EditProfileModal from "./EditProfileModal";
import type { AuthUser } from "@/auth/types/auth";

interface ActivityItem {
  type: "login" | "ticket";
  title: string;
  date: string;
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { hasAccess } = usePermissions();

  const [security, setSecurity] = useState<AuthUser | null>(null);
  const [ticketActivities, setTicketActivities] = useState<ActivityItem[]>([]);
  const [activityFailed, setActivityFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    // 1. Fetch user profile (including devices)
    getFullProfile()
      .then((raw) => {
        setSecurity(mapUser(raw));
      })
      .catch(() => {});

    // 2. Fetch tickets to combine with login activity
    const userId = pb.authStore.record?.id;
    if (!userId) return;

    listUserTickets(userId)
      .then((tickets) => {
        setTicketActivities(
          tickets.map((ticket) => ({
            type: "ticket",
            title: ticket.subject,
            date: ticket.created,
          })),
        );
      })
      .catch(() => {
        setActivityFailed(true);
      });
  }, []);

  // Merge login and ticket activity, newest first.
  const activities = useMemo<ActivityItem[]>(() => {
    const loginActivities: ActivityItem[] = (security?.devices ?? []).map(
      (device) => ({
        type: "login",
        title: `${device.os} · ${device.browser}`,
        date: device.last_seen,
      }),
    );

    return [...loginActivities, ...ticketActivities]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [security, ticketActivities]);

  const displayUser = security || user;
  if (!displayUser) return null;

  const fullName = `${displayUser.first_name} ${displayUser.last_name}`.trim();
  const displayName =
    fullName || displayUser.username || displayUser.phone_number;
  const isAdmin = hasAccess("admin_panel", "read");

  const avatarUrl = displayUser.avatar
    ? `${pb.baseUrl}/api/files/accounts/${displayUser.id}/${displayUser.avatar}`
    : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.title")}</h1>
        {isAdmin && (
          <button
            onClick={() => navigate("/admin")}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Admin Panel
          </button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("dashboard.profile")}</h2>
            <button
              onClick={() => setIsEditing(true)}
              className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {t("dashboard.edit")}
            </button>
          </div>
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="size-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <User className="size-8" />
              </div>
            )}
            <div>
              <p className="text-lg font-bold">{displayName}</p>
              <p className="text-sm text-neutral-500">{displayUser.email}</p>
              <p className="text-sm text-neutral-500" dir="ltr">
                {displayUser.phone_number}
              </p>
            </div>
          </div>
        </section>

        {/* Recent Activity Card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="size-5 text-neutral-500" />
            <h2 className="text-lg font-semibold">
              {t("dashboard.recentActivity")}
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-neutral-600 dark:text-neutral-400">
            {activities.length > 0 ? (
              activities.map((act, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between border-b pb-2 last:border-0 dark:border-neutral-800"
                >
                  <div className="flex items-center gap-2">
                    {act.type === "login" ? (
                      <Clock className="size-3.5 text-neutral-400" />
                    ) : (
                      <Ticket className="size-3.5 text-blue-400" />
                    )}
                    <span>{act.title}</span>
                  </div>
                  <span className="text-xs text-neutral-400">
                    {new Date(act.date).toLocaleString()}
                  </span>
                </li>
              ))
            ) : activityFailed ? (
              <p className="text-red-500">{t("dashboard.activityError")}</p>
            ) : (
              <p>{t("dashboard.noActivity")}</p>
            )}
          </ul>
        </section>
      </div>

      {isEditing && <EditProfileModal onClose={() => setIsEditing(false)} />}
    </div>
  );
}
