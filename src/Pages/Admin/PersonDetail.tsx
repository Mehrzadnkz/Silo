// =====================================================================
// Admin/PersonDetail.tsx
// One civil identity record. The same screen creates a new record
// (/admin/persons/new) and edits an existing one (/admin/persons/:id).
//
// Read access to "persons" lets a staff member open the record; the form
// fields only become editable, and the Save / Delete buttons only appear,
// when the role also holds write / delete on that module.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { formatDate } from "@/lib/accountActivity";
import {
  createPerson,
  deletePerson,
  getPerson,
  getPersonName,
  updatePerson,
  PERSON_BLOOD_TYPES,
  PERSON_GENDERS,
  PERSON_RELIGIONS,
  type Person,
  type PersonInput,
} from "@/services/persons.service";
import { listAccounts, getAccountName, type AdminAccount } from "@/services/admin.service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Form state mirrors the writable fields, but keeps numbers as strings so
// an empty input stays empty instead of becoming 0.
interface PersonFormState {
  first_name: string;
  last_name: string;
  father_name: string;
  mother_name: string;
  national_id: string;
  age: string;
  birthday: string;
  gender: string;
  nationality: string;
  religion: string;
  blood_type: string;
  account: string;
}

const EMPTY_FORM: PersonFormState = {
  first_name: "",
  last_name: "",
  father_name: "",
  mother_name: "",
  national_id: "",
  age: "",
  birthday: "",
  gender: "",
  nationality: "",
  religion: "",
  blood_type: "",
  account: "",
};

function toForm(person: Person): PersonFormState {
  return {
    first_name: person.first_name ?? "",
    last_name: person.last_name ?? "",
    father_name: person.father_name ?? "",
    mother_name: person.mother_name ?? "",
    national_id:
      typeof person.notinal_id === "number" ? String(person.notinal_id) : "",
    age: typeof person.age === "number" ? String(person.age) : "",
    birthday: person.birthday ? person.birthday.slice(0, 10) : "",
    gender: person.gender ?? "",
    nationality: person.nationality ?? "",
    religion: person.religion ?? "",
    blood_type: person.blood_type ?? "",
    account: person.account ?? "",
  };
}

export default function AdminPersonDetail() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { hasAccess } = usePermissions();

  const canWrite = hasAccess("persons", "write");
  const canDelete = hasAccess("persons", "delete");

  const [person, setPerson] = useState<Person | null>(null);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [form, setForm] = useState<PersonFormState>(() => ({
    ...EMPTY_FORM,
    // Links the record straight to an account when the page is opened from
    // the account screen: /admin/persons/new?account=<id>
    account: searchParams.get("account") ?? "",
  }));
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        // The account list is only needed to pick an owner; skip the request
        // when the viewer cannot list accounts at all.
        const accountList = hasAccess("accounts", "read")
          ? await listAccounts()
          : [];
        if (active) setAccounts(accountList);

        if (!isNew && id) {
          const record = await getPerson(id);
          if (!active) return;
          setPerson(record);
          setForm(toForm(record));
        }
      } catch {
        if (active) setError(t("admin.personDetail.loadError"));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [id, isNew, hasAccess, t]);

  const update = (key: keyof PersonFormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const accountItems = useMemo(
    () =>
      accounts.map((account) => ({
        value: account.id,
        label: getAccountName(account),
      })),
    [accounts],
  );

  // Labels for the Select.Value render functions (Base UI has no
  // "placeholder" prop), so an empty select still shows a hint.
  const selectedAccountLabel =
    accountItems.find((item) => item.value === form.account)?.label ?? "";
  const selectedGenderLabel = form.gender
    ? t(`admin.personDetail.genders.${form.gender}`)
    : "";
  const selectedReligionLabel = form.religion
    ? t(`admin.personDetail.religions.${form.religion}`)
    : "";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload: PersonInput = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      father_name: form.father_name.trim(),
      mother_name: form.mother_name.trim(),
      nationality: form.nationality.trim(),
      gender: (form.gender || "") as PersonInput["gender"],
      religion: (form.religion || "") as PersonInput["religion"],
      blood_type: (form.blood_type || "") as PersonInput["blood_type"],
      birthday: form.birthday || "",
    };

    if (form.account) payload.account = form.account;
    if (form.national_id.trim()) payload.notinal_id = Number(form.national_id);
    if (form.age.trim()) payload.age = Number(form.age);

    try {
      const saved = isNew
        ? await createPerson(payload)
        : await updatePerson(id as string, payload);

      navigate(`/admin/persons/${saved.id}`, { replace: true });
      setPerson(saved);
      setForm(toForm(saved));
    } catch {
      setError(t("admin.personDetail.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!person) return;
    if (
      !window.confirm(
        t("admin.personDetail.deleteConfirm", { name: getPersonName(person) }),
      )
    )
      return;

    setDeleting(true);
    try {
      await deletePerson(person.id);
      navigate("/admin/persons", { replace: true });
    } catch {
      setError(t("admin.personDetail.deleteError"));
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800" />;
  }

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5"
        render={<Link to="/admin/persons" />}
      >
        <ArrowLeft className="size-4" />
        {t("admin.personDetail.back")}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>
            {isNew
              ? t("admin.personDetail.createTitle")
              : getPersonName(person)}
          </CardTitle>
          <CardDescription>
            {isNew
              ? t("admin.personDetail.createSubtitle")
              : t("admin.personDetail.meta", {
                  created: formatDate(person?.created, locale),
                  updated: formatDate(person?.updated, locale),
                })}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup className="gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="person-first-name">
                    {t("admin.accountDetail.firstName")}
                  </FieldLabel>
                  <Input
                    id="person-first-name"
                    value={form.first_name}
                    disabled={!canWrite}
                    onChange={(event) => update("first_name", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-last-name">
                    {t("admin.accountDetail.lastName")}
                  </FieldLabel>
                  <Input
                    id="person-last-name"
                    value={form.last_name}
                    disabled={!canWrite}
                    onChange={(event) => update("last_name", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-father">
                    {t("admin.persons.fatherName")}
                  </FieldLabel>
                  <Input
                    id="person-father"
                    value={form.father_name}
                    disabled={!canWrite}
                    onChange={(event) => update("father_name", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-mother">
                    {t("admin.personDetail.motherName")}
                  </FieldLabel>
                  <Input
                    id="person-mother"
                    value={form.mother_name}
                    disabled={!canWrite}
                    onChange={(event) => update("mother_name", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-national-id">
                    {t("admin.personDetail.nationalId")}
                  </FieldLabel>
                  <Input
                    id="person-national-id"
                    type="number"
                    dir="ltr"
                    value={form.national_id}
                    disabled={!canWrite}
                    onChange={(event) => update("national_id", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-age">
                    {t("admin.personDetail.age")}
                  </FieldLabel>
                  <Input
                    id="person-age"
                    type="number"
                    value={form.age}
                    disabled={!canWrite}
                    onChange={(event) => update("age", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-birthday">
                    {t("admin.persons.birthday")}
                  </FieldLabel>
                  <Input
                    id="person-birthday"
                    type="date"
                    dir="ltr"
                    value={form.birthday}
                    disabled={!canWrite}
                    onChange={(event) => update("birthday", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="person-nationality">
                    {t("admin.persons.nationality")}
                  </FieldLabel>
                  <Input
                    id="person-nationality"
                    value={form.nationality}
                    disabled={!canWrite}
                    onChange={(event) => update("nationality", event.target.value)}
                    className="h-9 rounded-lg"
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Field>
                  <FieldLabel>{t("admin.personDetail.gender")}</FieldLabel>
                  <Select
                    items={[
                      { value: "", label: t("admin.personDetail.notSet") },
                      ...PERSON_GENDERS.map((gender) => ({
                        value: gender,
                        label: t(`admin.personDetail.genders.${gender}`),
                      })),
                    ]}
                    value={form.gender}
                    onValueChange={(value) => update("gender", String(value ?? ""))}
                    disabled={!canWrite}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {(value) =>
                          value
                            ? selectedGenderLabel
                            : t("admin.personDetail.notSet")
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PERSON_GENDERS.map((gender) => (
                        <SelectItem key={gender} value={gender}>
                          {t(`admin.personDetail.genders.${gender}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>{t("admin.personDetail.religion")}</FieldLabel>
                  <Select
                    items={PERSON_RELIGIONS.map((religion) => ({
                      value: religion,
                      label: t(`admin.personDetail.religions.${religion}`),
                    }))}
                    value={form.religion}
                    onValueChange={(value) => update("religion", String(value ?? ""))}
                    disabled={!canWrite}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {(value) =>
                          value
                            ? selectedReligionLabel
                            : t("admin.personDetail.notSet")
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PERSON_RELIGIONS.map((religion) => (
                        <SelectItem key={religion} value={religion}>
                          {t(`admin.personDetail.religions.${religion}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>{t("admin.personDetail.bloodType")}</FieldLabel>
                  <Select
                    items={PERSON_BLOOD_TYPES.map((blood) => ({
                      value: blood,
                      label: blood,
                    }))}
                    value={form.blood_type}
                    onValueChange={(value) => update("blood_type", String(value ?? ""))}
                    disabled={!canWrite}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {(value) =>
                          value ? form.blood_type : t("admin.personDetail.notSet")
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PERSON_BLOOD_TYPES.map((blood) => (
                        <SelectItem key={blood} value={blood}>
                          {blood}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              {accountItems.length > 0 && (
                <Field>
                  <FieldLabel>{t("admin.personDetail.linkedAccount")}</FieldLabel>
                  <Select
                    items={accountItems}
                    value={form.account}
                    onValueChange={(value) => update("account", String(value ?? ""))}
                    disabled={!canWrite}
                  >
                    <SelectTrigger className="w-full sm:w-80">
                      <SelectValue>
                        {(value) =>
                          value
                            ? selectedAccountLabel
                            : t("admin.personDetail.noAccount")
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
            </FieldGroup>

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}

            {!canWrite && (
              <p className="text-xs text-neutral-500">
                {t("admin.personDetail.readOnly")}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {canWrite && (
                <Button type="submit" disabled={saving}>
                  <Save />
                  {saving ? t("common.saving") : t("common.save")}
                </Button>
              )}

              {canDelete && person && (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                >
                  <Trash2 />
                  {t("admin.personDetail.delete")}
                </Button>
              )}

              {person?.account && (
                <Button
                  type="button"
                  variant="outline"
                  render={<Link to={`/admin/accounts/${person.account}`} />}
                >
                  {t("admin.personDetail.openAccount")}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
