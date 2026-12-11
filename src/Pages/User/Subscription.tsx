// =====================================================================
// Subscription.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import {
  CheckCircle,
  Shield,
  Zap,
  Globe,
  Server,
  type LucideIcon,
} from "lucide-react";

// --- Types ---
interface Subscription {
  id: string;
  plan: string;
  price: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  icon: LucideIcon;
}

interface ServerInfo {
  name: string;
  ping: string;
  status: "online" | "maintenance";
}

// --- Data ---
const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Basic",
    price: 0,
    features: ["1 Device", "Basic Speed", "No Logs"],
    icon: Shield,
  },
  {
    id: "pro",
    name: "Pro",
    price: 9.99,
    features: ["5 Devices", "High Speed", "All Servers", "No Logs"],
    icon: Zap,
  },
  {
    id: "ultimate",
    name: "Ultimate",
    price: 19.99,
    features: [
      "Unlimited Devices",
      "Ultra Speed",
      "All Servers",
      "Dedicated IP",
      "24/7 Support",
    ],
    icon: Globe,
  },
];

const SERVERS: ServerInfo[] = [
  { name: "Germany - Frankfurt", ping: "12ms", status: "online" },
  { name: "Netherlands - Amsterdam", ping: "18ms", status: "online" },
  { name: "USA - New York", ping: "85ms", status: "online" },
  { name: "Turkey - Istanbul", ping: "24ms", status: "online" },
  { name: "UAE - Dubai", ping: "35ms", status: "online" },
  { name: "Japan - Tokyo", ping: "120ms", status: "maintenance" },
];

export default function Subscription() {
  const { t } = useTranslation();
  const [activeSubscription, setActiveSubscription] =
    useState<Subscription | null>(null);

  useEffect(() => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("subscriptions")
      .getFirstListItem(`user = "${userId}" && is_active = true`)
      .then((res) => setActiveSubscription(res as unknown as Subscription))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">{t("settings.subscriptionTitle")}</h1>

      {/* Current Subscription */}
      {activeSubscription && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-900/50 dark:bg-green-900/20">
          <div className="flex items-center gap-3">
            <CheckCircle className="size-6 text-green-600 dark:text-green-400" />
            <h2 className="text-lg font-semibold text-green-800 dark:text-green-300">
              {t("settings.activeSubscription")}: {activeSubscription.plan}
            </h2>
          </div>
          <p className="mt-2 text-sm text-green-700 dark:text-green-400">
            {t("settings.expiresOn")}:{" "}
            {new Date(activeSubscription.end_date).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Plans */}
      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          return (
            <div
              key={plan.id}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Icon className="size-5" />
                </div>
                <h3 className="text-lg font-bold">{plan.name}</h3>
              </div>
              <p className="mb-4 text-3xl font-bold">
                ${plan.price}
                <span className="text-sm font-normal text-neutral-500">
                  /{t("settings.month")}
                </span>
              </p>
              <ul className="mb-6 space-y-2">
                {plan.features.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400"
                  >
                    <CheckCircle className="size-4 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <button className="w-full rounded-xl bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                {t("settings.buyPlan")}
              </button>
            </div>
          );
        })}
      </div>

      {/* Servers List */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="mb-4 flex items-center gap-2">
          <Server className="size-5 text-neutral-500" />
          <h2 className="text-lg font-semibold">
            {t("settings.availableServers")}
          </h2>
        </div>
        <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {SERVERS.map((s, i) => (
            <li key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`size-2 rounded-full ${s.status === "online" ? "bg-green-500" : "bg-yellow-500"}`}
                />
                <span className="text-sm font-medium">{s.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-500">{s.ping}</span>
                <span
                  className={`text-xs font-semibold ${s.status === "online" ? "text-green-600" : "text-yellow-600"}`}
                >
                  {s.status === "online"
                    ? t("settings.online")
                    : t("settings.maintenance")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
