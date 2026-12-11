import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { Plus, Trash2, Edit, User } from "lucide-react";

interface Person {
  id: string;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  nationality: string;
}

export default function Persons() {
  const { t } = useTranslation();
  const [persons, setPersons] = useState<Person[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [nationality, setNationality] = useState("");

  const fetchPersons = () => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("person")
      .getFullList({ filter: `account = "${userId}"`, sort: "-created" })
      .then((res) => setPersons(res as unknown as Person[]))
      .catch(() => {});
  };

  useEffect(() => {
    fetchPersons();
  }, []);

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setAge("");
    setGender("male");
    setNationality("");
  };

  const openEdit = (p: Person) => {
    setEditingPerson(p);
    setFirstName(p.first_name || "");
    setLastName(p.last_name || "");
    setAge(String(p.age || ""));
    setGender(p.gender || "male");
    setNationality(p.nationality || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = pb.authStore.record?.id;
    if (!userId) return;

    const data = {
      account: userId,
      first_name: firstName,
      last_name: lastName,
      age: age ? Number(age) : undefined,
      gender,
      nationality,
    };

    try {
      if (editingPerson) {
        await pb.collection("person").update(editingPerson.id, data);
        setEditingPerson(null);
      } else {
        await pb.collection("person").create(data);
        setIsCreating(false);
      }
      resetForm();
      fetchPersons();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("settings.confirmDelete"))) return;
    try {
      await pb.collection("person").delete(id);
      fetchPersons();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.persons")}</h1>
        <button
          onClick={() => {
            resetForm();
            setIsCreating(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          {t("settings.addPerson")}
        </button>
      </div>

      <div className="space-y-4">
        {persons.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <User className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold">
                    {p.first_name} {p.last_name}
                  </h3>
                  <p className="text-xs text-neutral-500">
                    {p.age} · {p.gender} · {p.nationality}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(p)}
                  className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Edit className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {persons.length === 0 && (
          <p className="text-center text-sm text-neutral-500">
            {t("settings.noPersons")}
          </p>
        )}
      </div>

      {(isCreating || editingPerson) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <h2 className="mb-4 text-lg font-bold">
              {editingPerson
                ? t("settings.editPerson")
                : t("settings.addPerson")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("settings.firstName")}
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.lastName")}
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.age")}
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.gender")}
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.nationality")}
                </label>
                <input
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingPerson(null);
                    resetForm();
                  }}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold dark:border-neutral-700"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
