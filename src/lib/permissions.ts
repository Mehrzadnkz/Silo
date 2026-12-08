// =====================================================================
// permissions.ts
// Small, dependency-free helpers for reading the permissions JSON that is
// stored on a role (and, as an override, on a single account).
//
// PocketBase returns a json field either as a parsed object or as a raw
// string depending on the driver, so every consumer must normalise it
// before use. Keeping that logic in one place means the role page, the
// permission hook and the account detail page always agree.
// =====================================================================
import type {
  ModulePermission,
  ModulePermissions,
} from "@/auth/types/auth";

// Every action a module can allow.
export const MODULE_ACTIONS: readonly ModulePermission[] = [
  "read",
  "write",
  "delete",
] as const;

// Human readable label key for an action ("read" -> "admin.access.actions.read").
export function actionLabelKey(action: ModulePermission): string {
  return `admin.access.actions.${action}`;
}

/**
 * Turn the value of a json field into a safe ModulePermissions object.
 * Invalid values (null, broken JSON, arrays) become an empty object so the
 * UI can render "no permissions" instead of crashing.
 */
export function normalizeModulePermissions(
  value: Partial<Record<string, unknown>> | string | null | undefined,
): ModulePermissions {
  if (!value) return {};

  let candidate: unknown = value;

  if (typeof value === "string") {
    try {
      candidate = JSON.parse(value);
    } catch {
      return {};
    }
  }

  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    return {};
  }

  const result: ModulePermissions = {};

  for (const [module, actions] of Object.entries(
    candidate as Record<string, unknown>,
  )) {
    if (!Array.isArray(actions)) continue;

    // Drop anything that is not a known action, so unknown values coming
    // from an older record can never produce a broken checkbox state.
    const clean = actions.filter((action): action is ModulePermission =>
      MODULE_ACTIONS.includes(action as ModulePermission),
    );

    if (clean.length > 0) result[module] = clean;
  }

  return result;
}

/**
 * Can the viewer manage (edit/ban/change role) a target account?
 * Mirrors the backend rule `@request.auth.role.rank > role.rank`, with the
 * founder bypass, so the UI never shows a button the server will reject.
 */
export function canManageAccount(options: {
  viewerRank: number;
  viewerFullAccess: boolean;
  targetRank: number;
  isSelf: boolean;
}): boolean {
  const { viewerRank, viewerFullAccess, targetRank, isSelf } = options;

  // Nobody edits their own access flags from the panel - not even a founder.
  if (isSelf) return false;

  if (viewerFullAccess) return true;

  return viewerRank > targetRank;
}
