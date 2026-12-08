// =====================================================================
// Admin/Vpn.tsx
// VPN configs per account, with an on/off switch and copyable payload.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Copy, Globe, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getAccountName,
  listVpnConfigs,
  updateVpnConfig,
  type AdminVpnConfig,
} from "@/services/admin.service";

export default function AdminVpn() {
  const { t } = useTranslation();

  const [configs, setConfigs] = useState<AdminVpnConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const items = await listVpnConfigs();
        if (!active) return;
        setConfigs(items);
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

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return configs;

    return configs.filter((config) => {
      const owner = config.expand?.user;
      return [
        config.config_name,
        config.server_address,
        owner?.username,
        owner?.first_name,
        owner?.last_name,
        owner?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [configs, query]);

  const handleToggle = async (config: AdminVpnConfig) => {
    setBusyId(config.id);
    try {
      const updated = await updateVpnConfig(config.id, {
        is_active: !config.is_active,
      });
      setConfigs((current) =>
        current.map((item) =>
          item.id === config.id ? { ...item, ...updated } : item,
        ),
      );
    } catch {
      setFailed(true);
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (config: AdminVpnConfig) => {
    if (!config.config_data) return;

    try {
      await navigator.clipboard.writeText(config.config_data);
      setCopiedId(config.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard can be blocked; nothing else to do
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("admin.vpn.title")}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {t("admin.vpn.subtitle")}
          </p>
        </div>
        <p className="text-sm text-neutral-500">
          {t("admin.vpn.total")}: <strong>{configs.length}</strong>
        </p>
      </header>

      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("admin.vpn.searchPlaceholder")}
          aria-label={t("admin.vpn.searchPlaceholder")}
          className="h-10 rounded-xl border-neutral-300 ps-9 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
        {loading ? (
          <div className="space-y-2 p-5" aria-hidden="true">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="h-10 animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800/60"
              />
            ))}
          </div>
        ) : failed ? (
          <p className="p-5 text-sm text-red-600 dark:text-red-400">
            {t("admin.vpn.error")}
          </p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center text-neutral-500">
            <Globe className="size-8" />
            <p className="text-sm">{t("admin.vpn.empty")}</p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filtered.map((config) => {
              const owner = config.expand?.user;

              return (
                <li
                  key={config.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {config.config_name}
                    </p>
                    <p
                      className="truncate text-xs text-neutral-500"
                      dir="ltr"
                    >
                      {config.server_address}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {owner
                        ? getAccountName(owner)
                        : t("admin.vpn.unknownOwner")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        config.is_active
                          ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                      }`}
                    >
                      {config.is_active
                        ? t("admin.vpn.active")
                        : t("admin.vpn.inactive")}
                    </span>

                    {config.config_data && (
                      <Button
                        type="button"
                        onClick={() => void handleCopy(config)}
                        className="h-9 gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                      >
                        <Copy className="size-3.5" />
                        {copiedId === config.id
                          ? t("settings.copied")
                          : t("settings.copyConfig")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      onClick={() => void handleToggle(config)}
                      disabled={busyId === config.id}
                      className="h-9 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {config.is_active
                        ? t("admin.vpn.deactivate")
                        : t("admin.vpn.activate")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
