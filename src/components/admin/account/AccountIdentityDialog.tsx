// =====================================================================
// AccountIdentityDialog.tsx
// Edits the plain identity fields of an account (name, username, email,
// phone). It is only rendered when the viewer has "accounts: write" and
// outranks the target account, which is exactly what the backend rule
// requires.
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  updateAccountIdentity,
  type AccountIdentityInput,
} from "@/services/accounts.service";
import type { AdminAccount } from "@/services/admin.service";

interface Props {
  account: AdminAccount;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (account: AdminAccount) => void;
}

export default function AccountIdentityDialog({
  account,
  open,
  onOpenChange,
  onSaved,
}: Props) {
  const { t } = useTranslation();

  const [form, setForm] = useState<AccountIdentityInput>({
    first_name: account.first_name ?? "",
    last_name: account.last_name ?? "",
    username: account.username ?? "",
    email: account.email ?? "",
    phone_number: account.phone_number ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof AccountIdentityInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // Empty strings are dropped so PocketBase keeps the stored value
      // instead of clearing a field the admin did not touch.
      const payload: AccountIdentityInput = {};
      for (const [key, value] of Object.entries(form)) {
        if (value !== undefined && value !== null && value !== "") {
          payload[key as keyof AccountIdentityInput] = value;
        }
      }

      const updated = await updateAccountIdentity(account.id, payload);
      onSaved(updated);
      onOpenChange(false);
    } catch {
      setError(t("admin.accountDetail.identityError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("admin.accountDetail.editTitle")}</DialogTitle>
          <DialogDescription>
            {t("admin.accountDetail.editSubtitle")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup className="gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="account-first-name">
                  {t("admin.accountDetail.firstName")}
                </FieldLabel>
                <Input
                  id="account-first-name"
                  value={form.first_name ?? ""}
                  onChange={(event) => update("first_name", event.target.value)}
                  className="h-9 rounded-lg"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="account-last-name">
                  {t("admin.accountDetail.lastName")}
                </FieldLabel>
                <Input
                  id="account-last-name"
                  value={form.last_name ?? ""}
                  onChange={(event) => update("last_name", event.target.value)}
                  className="h-9 rounded-lg"
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="account-username">
                {t("admin.accountDetail.username")}
              </FieldLabel>
              <Input
                id="account-username"
                value={form.username ?? ""}
                onChange={(event) => update("username", event.target.value)}
                className="h-9 rounded-lg"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="account-email">
                {t("admin.accountDetail.email")}
              </FieldLabel>
              <Input
                id="account-email"
                type="email"
                dir="ltr"
                value={form.email ?? ""}
                onChange={(event) => update("email", event.target.value)}
                className="h-9 rounded-lg"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="account-phone">
                {t("admin.accountDetail.phone")}
              </FieldLabel>
              <Input
                id="account-phone"
                dir="ltr"
                value={form.phone_number ?? ""}
                onChange={(event) => update("phone_number", event.target.value)}
                className="h-9 rounded-lg"
              />
            </Field>
          </FieldGroup>

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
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
  );
}
