// =====================================================================
// VPN.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { ShieldLock, Copy } from "lucide-react";

interface VpnConfig {
  id: string;
  config_name: string;
  server_address: string;
  config_data: string;
}

export default function VPN() {
  const { t } = useTranslation();
  const [configs, setConfigs] = useState<VpnConfig[]>([]);

  useEffect(() => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("vpn_configs")
      .getFullList({ filter: `user = "${userId}"` })
      .then((res) => setConfigs(res as unknown as VpnConfig[]))
      .catch(() => {});
  }, []);

  const handleCopy = (data: string) => {
    navigator.clipboard.writeText(data);
    alert(t("settings.copied"));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("dashboard.vpn")}</h1>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <ul className="space-y-4">
          {configs.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between border-b pb-3 last:border-0 dark:border-neutral-800"
            >
              <div className="flex items-center gap-3">
                <ShieldLock className="size-5 text-blue-500" />
                <div>
                  <p className="font-medium">{c.config_name}</p>
                  <p className="text-xs text-neutral-500">{c.server_address}</p>
                </div>
              </div>
              <button
                onClick={() => handleCopy(c.config_data)}
                className="flex items-center gap-1 rounded-lg bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                <Copy className="size-3" />
                {t("settings.copyConfig")}
              </button>
            </li>
          ))}
          {configs.length === 0 && (
            <p className="text-sm text-neutral-500">
              {t("settings.noConfigs")}
            </p>
          )}
        </ul>
      </div>
    </div>
  );
}
