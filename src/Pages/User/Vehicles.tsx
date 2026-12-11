import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { pb } from "@/auth/lib/pocketbase";
import { Plus, Trash2, Edit, Car } from "lucide-react";

interface Vehicle {
  id: string;
  plate_number: string;
  model: string;
  color: string;
  build_year: number;
  is_active: boolean;
}

export default function Vehicles() {
  const { t } = useTranslation();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");
  const [year, setYear] = useState("");

  const fetchVehicles = () => {
    const userId = pb.authStore.record?.id;
    if (!userId) return;
    pb.collection("vehicles")
      .getFullList({ filter: `account = "${userId}"`, sort: "-created" })
      .then((res) => setVehicles(res as unknown as Vehicle[]))
      .catch(() => {});
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const resetForm = () => {
    setPlate("");
    setModel("");
    setColor("");
    setYear("");
  };

  const openEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setPlate(v.plate_number);
    setModel(v.model);
    setColor(v.color);
    setYear(String(v.build_year || ""));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = pb.authStore.record?.id;
    if (!userId) return;

    const data = {
      account: userId,
      plate_number: plate,
      model,
      color,
      build_year: year ? Number(year) : undefined,
      is_active: true,
    };

    try {
      if (editingVehicle) {
        await pb.collection("vehicles").update(editingVehicle.id, data);
        setEditingVehicle(null);
      } else {
        await pb.collection("vehicles").create(data);
        setIsCreating(false);
      }
      resetForm();
      fetchVehicles();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("settings.confirmDelete"))) return;
    try {
      await pb.collection("vehicles").delete(id);
      fetchVehicles();
    } catch {
      alert(t("errors.serverError"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.vehicles")}</h1>
        <button
          onClick={() => {
            resetForm();
            setIsCreating(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          {t("settings.addVehicle")}
        </button>
      </div>

      <div className="space-y-4">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Car className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{v.plate_number}</h3>
                  <p className="text-xs text-neutral-500">
                    {v.model} · {v.color}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(v)}
                  className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Edit className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {vehicles.length === 0 && (
          <p className="text-center text-sm text-neutral-500">
            {t("settings.noVehicles")}
          </p>
        )}
      </div>

      {(isCreating || editingVehicle) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-neutral-900">
            <h2 className="mb-4 text-lg font-bold">
              {editingVehicle
                ? t("settings.editVehicle")
                : t("settings.addVehicle")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("settings.plateNumber")}
                </label>
                <input
                  type="text"
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.model")}
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.color")}
                </label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  {t("settings.buildYear")}
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingVehicle(null);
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
