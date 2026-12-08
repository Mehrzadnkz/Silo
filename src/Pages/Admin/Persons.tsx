// =====================================================================
// Admin/Persons.tsx
// Every civil identity record, with a link to the full record page.
// The "New person" button only appears for a role that may write persons.
// =====================================================================
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight, Plus, Search, UserRound } from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { formatDate } from "@/lib/accountActivity";
import {
  getPersonName,
  listPersons,
  type Person,
} from "@/services/persons.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminPersons() {
  const { t, i18n } = useTranslation();
  const { hasAccess } = usePermissions();

  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

  const locale = i18n.language === "fa" ? "fa-IR" : "en-US";
  const canWrite = hasAccess("persons", "write");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const items = await listPersons();
        if (!active) return;
        setPersons(items);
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
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return persons;

    return persons.filter((person) =>
      [
        person.first_name,
        person.last_name,
        person.father_name,
        person.mother_name,
        person.nationality,
        person.expand?.account?.username,
        person.expand?.account?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [persons, query]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
            {t("admin.persons.title")}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {t("admin.persons.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <p className="text-xs text-neutral-500">
            {t("admin.persons.total")}: <strong>{persons.length}</strong>
          </p>
          {canWrite && (
            <Button
              size="sm"
              className="gap-1.5"
              render={<Link to="/admin/persons/new" />}
            >
              <Plus className="size-4" />
              {t("admin.persons.create")}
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
          placeholder={t("admin.persons.searchPlaceholder")}
          aria-label={t("admin.persons.searchPlaceholder")}
          className="h-9 rounded-lg ps-9"
        />
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-foreground/10 dark:bg-neutral-950/60">
        {loading ? (
          <div className="space-y-2 p-4" aria-hidden="true">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-9 animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800/60"
              />
            ))}
          </div>
        ) : failed ? (
          <p className="p-4 text-xs text-red-600 dark:text-red-400">
            {t("admin.persons.error")}
          </p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center text-neutral-500">
            <UserRound className="size-7" />
            <p className="text-xs">{t("admin.persons.empty")}</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-4">
                  {t("admin.persons.name")}
                </TableHead>
                <TableHead>{t("admin.persons.fatherName")}</TableHead>
                <TableHead>{t("admin.persons.nationality")}</TableHead>
                <TableHead>{t("admin.personDetail.nationalId")}</TableHead>
                <TableHead>{t("admin.persons.linkedAccount")}</TableHead>
                <TableHead>{t("admin.persons.created")}</TableHead>
                <TableHead className="pe-4 text-end">
                  <span className="sr-only">
                    {t("admin.personDetail.open")}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((person) => (
                <TableRow key={person.id} className="group">
                  <TableCell className="ps-4 font-medium">
                    <Link
                      to={`/admin/persons/${person.id}`}
                      className="hover:underline"
                    >
                      {getPersonName(person)}
                    </Link>
                  </TableCell>
                  <TableCell className="text-neutral-600 dark:text-neutral-300">
                    {person.father_name || "—"}
                  </TableCell>
                  <TableCell className="text-neutral-600 dark:text-neutral-300">
                    {person.nationality || "—"}
                  </TableCell>
                  <TableCell
                    className="text-neutral-600 dark:text-neutral-300"
                    dir="ltr"
                  >
                    {person.notinal_id || "—"}
                  </TableCell>
                  <TableCell>
                    {person.account ? (
                      <Link
                        to={`/admin/accounts/${person.account}`}
                        className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {person.expand?.account
                          ? person.expand.account.username ||
                            person.expand.account.email ||
                            person.account
                          : person.account}
                      </Link>
                    ) : (
                      <span className="text-neutral-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-neutral-500">
                    {formatDate(person.created, locale)}
                  </TableCell>
                  <TableCell className="pe-4 text-end">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t("admin.personDetail.open")}
                      render={<Link to={`/admin/persons/${person.id}`} />}
                    >
                      <ChevronRight />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
