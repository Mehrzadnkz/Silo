import { pb } from "@/auth/lib/pocketbase";

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  link: string;
  created: string;
}

export async function getNotifications(): Promise<Notification[]> {
  const userId = pb.authStore.record?.id;
  if (!userId) return [];
  return await pb.collection("notifications").getFullList({
    filter: `user = "${userId}"`,
    sort: "-created",
  });
}

export async function markAsRead(id: string): Promise<void> {
  await pb.collection("notifications").update(id, { read: true });
}

export async function markAllAsRead(): Promise<void> {
  const userId = pb.authStore.record?.id;
  if (!userId) return;
  const notifications = await pb.collection("notifications").getFullList({
    filter: `user = "${userId}" && read = false`,
  });
  for (const n of notifications) {
    await pb.collection("notifications").update(n.id, { read: true });
  }
}
