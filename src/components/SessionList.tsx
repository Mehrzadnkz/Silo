// =====================================================================
// SessionList.tsx
// Every browser session of the account, with the ability to sign one
// device out (or all of them). The data comes from /api/sessions/list,
// which is backed by PocketBase/pb_hooks/sessions.pb.js; the "sessions"
// collection itself is not readable from the client.
// =====================================================================
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Clock, Globe, LogOut, MapPin, Monitor, Smartphone } from "lucide-react";
import { useAuth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  listSessions,
  registerCurrentSession,
  revokeAllSessions,
  revokeSession,
  type UserSession,
} from "@/services/sessions.service";

function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
}

function DeviceIcon({ os }: { os: string }) {
  const normalized = os.toLowerCase();

  if (normalized.includes("windows") || normalized.includes("linux")) {
    return <Monitor className="size-4" />;
  }

  if (
    normalized.includes("apple") ||
    normalized.includes("ios") ||
    normalized.includes("android")
  ) {
    return <Smartphone className="size-4" />;
  }

  return <Globe className="size-4" />;
}

export default function SessionList() {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();

  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  const formatDate = (value: string) => {
    const date = parseDate(value);
    if (!date) return "—";

    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const signOutLocally = useCallback(() => {
    logout();
    window.location.assign("/login");
  }, [logout]);

  const refresh = useCallback(async () => {
    try {
      // Make sure this browser is in the list before reading it.
      await registerCurrentSession().catch(() => {});
      const items = await listSessions();
      setSessions(items);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        await registerCurrentSession().catch(() => {});
        const items = await listSessions();
        if (!active) return;
        setSessions(items);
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
  }, []);

  const handleSignOutOne = async (session: UserSession) => {
    setBusyId(session.id);

    try {
      const result = await revokeSession(session.id);

      if (result.signedOutCurrent) {
        signOutLocally();
        return;
      }

      setSessions((current) =>
        current.filter((item) => item.id !== session.id),
      );
    } catch {
      setFailed(true);
    } finally {
      setBusyId(null);
    }
  };

  const handleSignOutAll = async () => {
    setSigningOutAll(true);

    try {
      await revokeAllSessions();
      signOutLocally();
    } catch {
      setFailed(true);
      setSigningOutAll(false);
      setConfirmAll(false);
    }
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 p-6 dark:border-neutral-800">
        <div>
          <h2 className="text-lg font-semibold">
            {t("settings.devicesTitle")}
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {t("settings.sessionsSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!loading && sessions.length > 0 && (
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              {t("settings.sessionCount", { count: sessions.length })}
            </span>
          )}

          {confirmAll ? (
            <span className="flex items-center gap-1">
              <Button
                type="button"
                onClick={handleSignOutAll}
                disabled={signingOutAll}
                className="h-8 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
              >
                {signingOutAll
                  ? t("settings.signingOut")
                  : t("settings.signOutAllConfirm")}
              </Button>
              <Button
                type="button"
                onClick={() => setConfirmAll(false)}
                className="h-8 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
              >
                {t("common.cancel")}
              </Button>
            </span>
          ) : (
            <Button
              type="button"
              onClick={() => setConfirmAll(true)}
              disabled={loading || sessions.length === 0}
              className="h-8 gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <LogOut className="size-3.5" />
              {t("settings.signOutAll")}
            </Button>
          )}
        </div>
      </header>

      <div className="p-6">
        {loading ? (
          <ul className="space-y-4" aria-hidden="true">
            {[0, 1, 2].map((row) => (
              <li key={row} className="flex items-center gap-3">
                <div className="size-9 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800/60" />
                </div>
              </li>
            ))}
          </ul>
        ) : failed ? (
          <div className="flex items-center justify-between gap-3 py-4">
            <p className="text-sm text-red-600 dark:text-red-400">
              {t("settings.sessionsError")}
            </p>
            <Button
              type="button"
              onClick={() => {
                setLoading(true);
                void refresh();
              }}
              className="h-8 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {t("settings.retry")}
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center text-neutral-500">
            <Monitor className="size-8" />
            <p className="text-sm">{t("settings.noDevices")}</p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    <DeviceIcon os={session.os} />
                  </span>

                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span>{session.os || "—"}</span>
                      <span className="font-normal text-neutral-500">
                        {session.browser || "—"}
                      </span>
                      {session.is_current && (
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          {t("settings.sessionCurrent")}
                        </span>
                      )}
                    </p>

                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" />
                        {session.location || t("settings.unknownLocation")}
                      </span>
                      {session.ip && (
                        <span
                          className="inline-flex items-center gap-1"
                          dir="ltr"
                        >
                          <Globe className="size-3" />
                          {session.ip}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-end text-xs text-neutral-500">
                    <p className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {t("settings.lastSeen")}: {formatDate(session.last_seen)}
                    </p>
                  </div>

                  <Button
                    type="button"
                    onClick={() => void handleSignOutOne(session)}
                    disabled={busyId === session.id}
                    aria-label={t("settings.signOutDevice")}
                    className="h-8 gap-1.5 rounded-lg bg-red-50 px-3 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
                  >
                    <LogOut className="size-3.5" />
                    {busyId === session.id
                      ? t("settings.signingOut")
                      : t("settings.signOutDevice")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
