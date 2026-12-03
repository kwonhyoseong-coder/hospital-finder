import type { SearchFilters } from "@/features/hospital-search/search-machine";

type SearchControlsProps = {
  filters: SearchFilters;
  disabled?: boolean;
  onChange: (filters: SearchFilters) => void;
};

export function SearchControls({
  filters,
  disabled = false,
  onChange,
}: SearchControlsProps) {
  return (
    <fieldset className="rounded-3xl border border-emerald-900/10 bg-white/85 p-4 shadow-sm sm:p-5">
      <legend className="px-1 text-sm font-bold text-emerald-950">
        검색 조건
      </legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-emerald-900/10 px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-emerald-200 has-[:focus-visible]:outline-none has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55">
          <input
            type="checkbox"
            checked={filters.pediatric}
            disabled={disabled}
            onChange={(event) =>
              onChange({ ...filters, pediatric: event.target.checked })
            }
            className="h-5 w-5 accent-emerald-700 focus-visible:outline-none"
          />
          소아 진료
        </label>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-emerald-900/10 px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-emerald-200 has-[:focus-visible]:outline-none has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55">
          <input
            type="checkbox"
            checked={filters.moonlight}
            disabled={disabled}
            onChange={(event) =>
              onChange({ ...filters, moonlight: event.target.checked })
            }
            className="h-5 w-5 accent-emerald-700 focus-visible:outline-none"
          />
          달빛어린이병원
        </label>
      </div>
    </fieldset>
  );
}
