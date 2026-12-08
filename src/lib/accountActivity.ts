// =====================================================================
// accountActivity.ts
// The accounts collection stores "devices" and "ip_history" as JSON text.
// Depending on the driver they arrive as a string or as an already parsed
// value, so both are normalised here before the UI renders them.
// =====================================================================
import type { UserDevice } from "@/auth/types/auth";

function parseJson(value: unknown): unknown {
  if (!value) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
}

/** Devices recorded by the login tracker, newest activity first. */
export function parseDevices(value: unknown): UserDevice[] {
  const parsed = parseJson(value);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item): item is UserDevice => Boolean(item) && typeof item === "object")
    .sort(
      (a, b) =>
        new Date(b.last_seen ?? 0).getTime() -
        new Date(a.last_seen ?? 0).getTime(),
    );
}

/** IP history map, sorted by number of logins. */
export function parseIpHistory(value: unknown): Array<[string, number]> {
  const parsed = parseJson(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];

  return Object.entries(parsed as Record<string, unknown>)
    .filter(([, count]) => typeof count === "number")
    .map(([ip, count]) => [ip, count as number] as [string, number])
    .sort((a, b) => b[1] - a[1]);
}

/** Format a PocketBase date for display; "—" when it is missing or invalid. */
export function formatDate(value: string | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
