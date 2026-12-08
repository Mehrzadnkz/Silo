// =====================================================================
// adminRecords.ts
// Field definitions for the three simple admin modules. One generic page
// (Pages/Admin/Records.tsx) renders the list and the create/edit dialog
// from these definitions, so a new column only has to be described here.
// =====================================================================
import { Car, Mail, Share2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { EMAIL_STATUSES, SOCIAL_PLATFORMS } from "@/services/records.service";

export type RecordFieldType =
  | "text"
  | "number"
  | "email"
  | "date"
  | "select"
  | "boolean";

export interface RecordField {
  /** Collection field name. */
  name: string;
  /** i18n key of the label. */
  labelKey: string;
  type: RecordFieldType;
  /** Values of a select field. */
  options?: readonly string[];
  required?: boolean;
  /** Render the input left-to-right (numbers, urls, emails). */
  ltr?: boolean;
}

export interface RecordModuleConfig {
  key: "vehicles" | "social_media" | "emails";
  titleKey: string;
  subtitleKey: string;
  icon: LucideIcon;
  /** Field shown as the row title. */
  titleField: string;
  /** Extra fields shown under the title. */
  detailFields: string[];
  fields: RecordField[];
  /** Value used for a new row. */
  defaults: Record<string, string | boolean>;
}

export const VEHICLES_CONFIG: RecordModuleConfig = {
  key: "vehicles",
  titleKey: "admin.vehicles.title",
  subtitleKey: "admin.vehicles.subtitle",
  icon: Car,
  titleField: "plate_number",
  detailFields: ["model", "color", "build_year"],
  defaults: { plate_number: "", model: "", color: "", build_year: "", is_active: true },
  fields: [
    { name: "plate_number", labelKey: "admin.vehicles.plate", type: "text", required: true, ltr: true },
    { name: "model", labelKey: "admin.vehicles.model", type: "text" },
    { name: "color", labelKey: "admin.vehicles.color", type: "text" },
    { name: "build_year", labelKey: "admin.vehicles.buildYear", type: "number" },
    { name: "is_active", labelKey: "admin.records.active", type: "boolean" },
  ],
};

export const SOCIAL_CONFIG: RecordModuleConfig = {
  key: "social_media",
  titleKey: "admin.social.title",
  subtitleKey: "admin.social.subtitle",
  icon: Share2,
  titleField: "handle",
  detailFields: ["platform", "url"],
  defaults: { platform: "instagram", handle: "", url: "", is_verified: false },
  fields: [
    {
      name: "platform",
      labelKey: "admin.social.platform",
      type: "select",
      options: SOCIAL_PLATFORMS,
      required: true,
    },
    { name: "handle", labelKey: "admin.social.handle", type: "text", required: true, ltr: true },
    { name: "url", labelKey: "admin.social.url", type: "text", ltr: true },
    { name: "is_verified", labelKey: "admin.social.verified", type: "boolean" },
  ],
};

export const EMAILS_CONFIG: RecordModuleConfig = {
  key: "emails",
  titleKey: "admin.emails.title",
  subtitleKey: "admin.emails.subtitle",
  icon: Mail,
  titleField: "subject",
  detailFields: ["recipient", "status"],
  defaults: { recipient: "", subject: "", body: "", status: "queued" },
  fields: [
    { name: "recipient", labelKey: "admin.emails.recipient", type: "email", required: true, ltr: true },
    { name: "subject", labelKey: "admin.emails.subject", type: "text", required: true },
    {
      name: "status",
      labelKey: "admin.emails.statusLabel",
      type: "select",
      options: EMAIL_STATUSES,
      required: true,
    },
    { name: "body", labelKey: "admin.emails.body", type: "text" },
  ],
};
