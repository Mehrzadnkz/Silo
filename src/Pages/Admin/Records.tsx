// =====================================================================
// Admin/Records.tsx
// One reusable list + form for the modules that are "a row per account":
// vehicles, social media and emails.
//
// The page is driven by the config passed in from the route, so the three
// sections share the loading, search, permission and dialog logic.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, Search } from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { formatDate } from "@/lib/accountActivity";
import {
  emailsService,
  getOwnerName,
  socialService,
  vehiclesService,
  type EmailRecord,
  type SocialRecord,
  type VehicleRecord,
} from "@/services/records.service";
import {
  getAccountName,
  listAccounts,
  type AdminAccount,
} from "@/services/admin.service";
import type { RecordField, RecordModuleConfig } from "@/config/adminRecords";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Union of the three row shapes: the generic page only touches the shared
// fields (id, created, expand) plus the configured ones.
type AnyRecord = VehicleRecord | SocialRecord | EmailRecord;

type FormState = Record<string, string | boolean>;

interface Props {
  config: RecordModuleConfig;
}

export default function AdminRecords({ config }: Props) {
  const { t, i18n } = useTranslation();
  const { hasAccess } = usePermissions();

  const canWrite = hasAccess(config.key, "write");
  const canDelete = hasAccess(config.key, "delete");
  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";
  const Icon = config.icon;

  const [rows, setRows] = useState<AnyRecord[]>([]);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AnyRecord | null>(null);
  const [form, setForm] = useState<FormState>({ ...config.defaults });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const service = useMemo(() => {
    switch (config.key) {
      case "vehicles":
        return vehiclesService;
      case "social_media":
        return socialService;
      default:
        return emailsService;
    }
  }, [config.key]);

  // Bumping this key re-runs the loader (retry button, after a save).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [rowList, accountList] = await Promise.all([
          service.list(),
          hasAccess("accounts", "read") ? listAccounts() : Promise.resolve([]),
        ]);
        if (!active) return;
        setRows(rowList);
        setAccounts(accountList);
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
  }, [service, hasAccess, reloadKey]);

  const reload = () => {
    setLoading(true);
    setFailed(false);
    setReloadKey((key) => key + 1);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;

    return rows.filter((row) => {
      const haystack = [
        getOwnerName(row),
        ...config.detailFields.map((field) =>
          String(row[field as keyof AnyRecord] ?? ""),
        ),
        String(row[config.titleField as keyof AnyRecord] ?? ""),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [rows, query, config]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...config.defaults });
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (row: AnyRecord) => {
    const next: FormState = { ...config.defaults };
    for (const field of config.fields) {
      const value = row[field.name as keyof AnyRecord];
      next[field.name] =
        field.type === "boolean" ? Boolean(value) : String(value ?? "");
    }
    next.account = row.account ?? "";
    setEditing(row);
    setForm(next);
    setFormError(null);
    setDialogOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    const payload: Record<string, unknown> = {};

    for (const field of config.fields) {
      const raw = form[field.name];

      if (field.type === "boolean") {
        payload[field.name] = Boolean(raw);
        continue;
      }

      const value = String(raw ?? "").trim();
      if (!value) continue;
      payload[field.name] = field.type === "number" ? Number(value) : value;
    }

    if (form.account) payload.account = form.account;

    if (config.key === "emails" && payload.status === "sent") {
      payload.sent_at = new Date().toISOString();
    }

    try {
      if (editing) await service.update(editing.id, payload);
      else await service.create(payload);

      setDialogOpen(false);
      reload();
    } catch {
      setFormError(t("admin.records.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: AnyRecord) => {
    if (!window.confirm(t("admin.records.deleteConfirm"))) return;

    try {
      await service.remove(row.id);
      setRows((current) => current.filter((item) => item.id !== row.id));
    } catch {
      setFailed(true);
    }
  };

  const accountItems = accounts.map((account) => ({
    value: account.id,
    label: getAccountName(account),
  }));

  // Base UI's Select.Value renders whatever the function returns, so the
  // empty state has to be spelled out instead of using a placeholder prop.
  const selectedAccountLabel =
    accountItems.find((item) => item.value === String(form.account ?? ""))
      ?.label ?? "";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
            {t(config.titleKey)}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {t(config.subtitleKey)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <p className="text-xs text-neutral-500">
            {t("admin.records.total")}: <strong>{rows.length}</strong>
          </p>
          {canWrite && (
            <Button size="sm" onClick={openCreate} className="gap-1.5">
              <Plus className="size-4" />
              {t("admin.records.create")}
            </Button>
          )}
        </div>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("admin.records.searchPlaceholder")}
          aria-label={t("admin.records.searchPlaceholder")}
          className="h-9 rounded-lg ps-9"
        />
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-foreground/10 dark:bg-neutral-950/60">
        {loading ? (
          <div className="space-y-2 p-4" aria-hidden="true">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="h-10 animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800/60"
              />
            ))}
          </div>
        ) : failed ? (
          <div className="space-y-2 p-4">
            <p className="text-xs text-red-600 dark:text-red-400">
              {t("admin.records.loadError")}
            </p>
            <Button variant="outline" size="sm" onClick={() => reload()}>
              {t("common.retry")}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center text-neutral-500">
            <Icon className="size-7" />
            <p className="text-xs">{t("admin.records.empty")}</p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filtered.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                    <span dir="ltr" className="truncate">
                      {String(row[config.titleField as keyof AnyRecord] ?? "—")}
                    </span>
                    {config.key === "emails" && (
                      <Badge
                        variant={
                          (row as EmailRecord).status === "sent"
                            ? "default"
                            : (row as EmailRecord).status === "failed"
                              ? "destructive"
                              : "outline"
                        }
                      >
                        {t(
                          `admin.emails.status.${(row as EmailRecord).status}`,
                        )}
                      </Badge>
                    )}
                    {config.key === "social_media" &&
                      (row as SocialRecord).is_verified && (
                        <Badge variant="secondary">
                          {t("admin.social.verified")}
                        </Badge>
                      )}
                    {config.key === "vehicles" &&
                      (row as VehicleRecord).is_active === false && (
                        <Badge variant="outline">
                          {t("admin.vpn.inactive")}
                        </Badge>
                      )}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-neutral-500">
                    {config.detailFields
                      .map((field) => {
                        const value = row[field as keyof AnyRecord];
                        return value === undefined ||
                          value === null ||
                          value === ""
                          ? null
                          : String(value);
                      })
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </p>

                  <p className="mt-0.5 text-[11px] text-neutral-400">
                    {row.account ? (
                      <Link
                        to={`/admin/accounts/${row.account}`}
                        className="hover:underline"
                      >
                        {getOwnerName(row)}
                      </Link>
                    ) : (
                      t("admin.records.noAccount")
                    )}
                    {" · "}
                    {formatDate(row.created, locale)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {canWrite && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(row)}
                    >
                      {t("admin.accountDetail.edit")}
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => void handleDelete(row)}
                    >
                      {t("admin.personDetail.delete")}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing
                ? t("admin.records.editTitle")
                : t("admin.records.createTitle")}
            </DialogTitle>
            <DialogDescription>{t(config.subtitleKey)}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup className="gap-3">
              {accountItems.length > 0 && (
                <Field>
                  <FieldLabel>{t("admin.records.account")}</FieldLabel>
                  <Select
                    items={accountItems}
                    value={String(form.account ?? "")}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        account: String(value ?? ""),
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {(value) =>
                          value
                            ? selectedAccountLabel
                            : t("admin.records.noAccount")
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {getAccountName(account)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}

              {config.fields.map((field: RecordField) => {
                if (field.type === "boolean") {
                  const active = Boolean(form[field.name]);
                  return (
                    <Field key={field.name}>
                      <FieldLabel>{t(field.labelKey)}</FieldLabel>
                      <Button
                        type="button"
                        variant={active ? "default" : "outline"}
                        size="sm"
                        aria-pressed={active}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            [field.name]: !active,
                          }))
                        }
                        className="w-fit"
                      >
                        {active
                          ? t("admin.records.enabled")
                          : t("admin.records.disabled")}
                      </Button>
                    </Field>
                  );
                }

                if (field.type === "select") {
                  const options = field.options ?? [];
                  return (
                    <Field key={field.name}>
                      <FieldLabel>{t(field.labelKey)}</FieldLabel>
                      <Select
                        items={options.map((option) => ({
                          value: option,
                          label: t(`admin.records.options.${option}`),
                        }))}
                        value={String(form[field.name] ?? "")}
                        onValueChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            [field.name]: String(value ?? ""),
                          }))
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue>
                            {(value) =>
                              value
                                ? t(`admin.records.options.${String(value)}`)
                                : t("admin.personDetail.notSet")
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((option) => (
                            <SelectItem key={option} value={option}>
                              {t(`admin.records.options.${option}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  );
                }

                return (
                  <Field key={field.name}>
                    <FieldLabel htmlFor={`record-${field.name}`}>
                      {t(field.labelKey)}
                    </FieldLabel>
                    <Input
                      id={`record-${field.name}`}
                      type={
                        field.type === "number"
                          ? "number"
                          : field.type === "email"
                            ? "email"
                            : "text"
                      }
                      dir={field.ltr ? "ltr" : undefined}
                      required={field.required}
                      value={String(form[field.name] ?? "")}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          [field.name]: event.target.value,
                        }))
                      }
                      className="h-9 rounded-lg"
                    />
                  </Field>
                );
              })}
            </FieldGroup>

            {formError && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common.saving") : t("common.save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
