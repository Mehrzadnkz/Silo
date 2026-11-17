// src/components/SearchableCountrySelect.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { countries } from "@/data/countries";
import { useTranslation } from "react-i18next";

interface Props {
  id?: string;
  value: string;
  onChange: (code: string) => void;
  countriesReady?: boolean;
  className?: string;
}

export default function SearchableCountrySelect({
  id,
  value,
  onChange,
  className = "",
  countriesReady = true,
}: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selected = countries.find((c) => c.code === value);

  // Filtered By Search
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter((c) => {
      const name = t(`Country.${c.code}`, c.code).toLowerCase();
      return (
        name.includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.value.includes(q)
      );
    });
  }, [query, t]);

  const selectedLabel = selected
    ? `${selected.flag} ${countriesReady ? t(`Country.${selected.code}`, selected.code) : selected.code} (${selected.value})`
    : "Select country...";

  return (
    <div ref={ref} className={`relative w-full ${className}`}>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 shadow-sm transition-colors hover:bg-neutral-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
      >
        <span className="truncate">{selectedLabel}</span>
        <svg
          className={`size-4 shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900">
          {/* Search input */}
          <div className="border-b border-neutral-200 p-2 dark:border-neutral-700">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country..."
              className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-sm outline-none focus:border-blue-500 dark:border-neutral-700 dark:bg-neutral-800"
            />
          </div>

          {/* List */}
          <div className="max-h-60 overflow-y-auto p-1 select-scroll">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-neutral-500">
                No country found
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-colors hover:bg-blue-50 dark:hover:bg-neutral-800 ${
                    c.code === value
                      ? "bg-blue-50 font-medium dark:bg-neutral-800"
                      : ""
                  }`}
                >
                  <span>{c.flag}</span>
                  <span className="flex-1 truncate">
                    {countriesReady ? t(`Country.${c.code}`, c.code) : c.code}
                  </span>
                  <span className="text-xs text-neutral-400">{c.value}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
