// =====================================================================
// records.service.ts
// The three "simple" admin modules share the same shape: a row that points
// at one account plus a handful of fields. Instead of three near-identical
// services, one generic CRUD helper is typed per module below.
//
// The collections are created by
// pb_migrations/1796310000_created_module_collections.js
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";

// A reference to the owning account, as returned by an "expand".
export interface RecordOwner {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

interface BaseRecord {
  id: string;
  account?: string;
  created: string;
  updated: string;
  expand?: { account?: RecordOwner };
}

export interface VehicleRecord extends BaseRecord {
  plate_number: string;
  model?: string;
  color?: string;
  build_year?: number;
  is_active?: boolean;
}

export interface SocialRecord extends BaseRecord {
  platform: string;
  handle: string;
  url?: string;
  is_verified?: boolean;
}

export type EmailStatus = "queued" | "sent" | "failed";

export interface EmailRecord extends BaseRecord {
  recipient: string;
  subject: string;
  body?: string;
  status: EmailStatus;
  sent_at?: string;
}

export const EMAIL_STATUSES: readonly EmailStatus[] = [
  "queued",
  "sent",
  "failed",
];

export const SOCIAL_PLATFORMS = [
  "instagram",
  "telegram",
  "x",
  "linkedin",
  "whatsapp",
  "youtube",
  "other",
] as const;

/** Read every row of a module collection, newest first. */
async function listRecords<T extends BaseRecord>(
  collection: string,
): Promise<T[]> {
  return pb.collection(collection).getFullList<T>({
    sort: "-created",
    expand: "account",
  });
}

async function createRecord<T extends BaseRecord>(
  collection: string,
  payload: Record<string, unknown>,
): Promise<T> {
  return pb.collection(collection).create<T>(payload);
}

async function updateRecord<T extends BaseRecord>(
  collection: string,
  id: string,
  payload: Record<string, unknown>,
): Promise<T> {
  return pb.collection(collection).update<T>(id, payload);
}

async function deleteRecord(
  collection: string,
  id: string,
): Promise<void> {
  await pb.collection(collection).delete(id);
}

// ---------------------------------------------------------------------
// Vehicles
// ---------------------------------------------------------------------
export const vehiclesService = {
  list: () => listRecords<VehicleRecord>("vehicles"),
  create: (payload: Record<string, unknown>) =>
    createRecord<VehicleRecord>("vehicles", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateRecord<VehicleRecord>("vehicles", id, payload),
  remove: (id: string) => deleteRecord("vehicles", id),
};

// ---------------------------------------------------------------------
// Social media
// ---------------------------------------------------------------------
export const socialService = {
  list: () => listRecords<SocialRecord>("social_media"),
  create: (payload: Record<string, unknown>) =>
    createRecord<SocialRecord>("social_media", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateRecord<SocialRecord>("social_media", id, payload),
  remove: (id: string) => deleteRecord("social_media", id),
};

// ---------------------------------------------------------------------
// Emails (outbox)
// ---------------------------------------------------------------------
export const emailsService = {
  list: () => listRecords<EmailRecord>("emails"),
  create: (payload: Record<string, unknown>) =>
    createRecord<EmailRecord>("emails", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateRecord<EmailRecord>("emails", id, payload),
  remove: (id: string) => deleteRecord("emails", id),
};

/** Owner display name for any module row. */
export function getOwnerName(record: {
  expand?: { account?: RecordOwner };
}): string {
  const owner = record.expand?.account;
  if (!owner) return "—";
  const full = `${owner.first_name ?? ""} ${owner.last_name ?? ""}`.trim();
  return full || owner.username || owner.email || owner.id;
}
