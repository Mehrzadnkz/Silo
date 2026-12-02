// =====================================================================
// Subscription.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { CreditCard, CheckCircle } from "lucide-react";

interface Subscription {
  id: string;
  plan: string;
  price: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export default function Subscription() {
  const { t } = useTranslation();
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("subscriptions")
      .getFirstListItem(`user = "${userId}" && is_active = true`)
      .then((res) => setSubscription(res as unknown as Subscription))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("settings.subscriptionTitle")}</h1>

      {subscription ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="flex items-center gap-3">
            <CheckCircle className="size-6 text-green-500" />
            <h2 className="text-lg font-semibold">{subscription.plan}</h2>
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-neutral-500">
                {t("settings.startDate")}
              </dt>
              <dd className="font-medium">
                {new Date(subscription.start_date).toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-500">
                {t("settings.endDate")}
              </dt>
              <dd className="font-medium">
                {new Date(subscription.end_date).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="flex flex-col items-center gap-3 text-neutral-500">
            <CreditCard className="size-10" />
            <p>{t("settings.noActiveSubscription")}</p>
            <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              {t("settings.buySubscription")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
