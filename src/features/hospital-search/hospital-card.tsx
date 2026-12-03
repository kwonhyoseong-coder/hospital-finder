import Link from "next/link";
import type { Ref } from "react";

import { formatHospitalDistance } from "@/features/hospital-search/format-distance";
import type { HospitalSearchItem } from "@/features/hospital-search/types";

const OPERATING_STATUS_LABELS = {
  OPEN: "진료 중으로 예상",
  CLOSED: "진료 종료로 예상",
  UNKNOWN: "진료 여부 확인 필요",
} as const;

const OPERATING_STATUS_STYLES = {
  OPEN: "bg-emerald-100 text-emerald-900",
  CLOSED: "bg-slate-100 text-slate-700",
  UNKNOWN: "bg-amber-100 text-amber-900",
} as const;

export function HospitalCard({
  item,
  selected = false,
  onShowOnMap,
  mapButtonRef,
  onDetailActivate,
}: {
  item: HospitalSearchItem;
  selected?: boolean;
  onShowOnMap?: (id: string) => void;
  mapButtonRef?: Ref<HTMLButtonElement>;
  onDetailActivate?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <li>
      <article
        aria-current={selected ? "true" : undefined}
        className={`min-w-0 rounded-3xl border bg-white p-5 shadow-[0_18px_50px_-30px_rgba(6,78,59,0.45)] sm:p-6 ${selected ? "border-rose-400 ring-4 ring-rose-100" : "border-emerald-900/10"}`}
      >
        {selected ? (
          <p className="mb-2 text-xs font-bold text-rose-700">
            지도에서 선택됨
          </p>
        ) : null}
        <div className="flex min-w-0 items-start justify-between gap-3">
          <h2 className="min-w-0 text-lg leading-7 font-bold break-words text-emerald-950 sm:text-xl">
            {item.name}
          </h2>
          <span className="shrink-0 rounded-full bg-emerald-950 px-3 py-1 text-sm font-bold text-white">
            {formatHospitalDistance(item.distanceMeters)}
          </span>
        </div>

        <p className="mt-3 text-sm leading-6 break-words text-emerald-950/70">
          {item.roadAddress}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${OPERATING_STATUS_STYLES[item.openStatus]}`}
          >
            {OPERATING_STATUS_LABELS[item.openStatus]}
          </span>
          {item.pediatricCapability === "CONFIRMED" ? (
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
              소아 진료
            </span>
          ) : null}
          {item.isMoonlight === true ? (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-900">
              달빛어린이병원
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/hospital?id=${encodeURIComponent(item.id)}`}
            onClick={onDetailActivate}
            aria-label={`${item.name} 상세 보기`}
            className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white"
          >
            상세 보기
          </Link>
          {onShowOnMap === undefined ? null : (
            <button
              ref={mapButtonRef}
              type="button"
              onClick={() => onShowOnMap(item.id)}
              aria-label={`${item.name} 지도에서 보기`}
              className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:ring-4 focus-visible:ring-emerald-200 focus-visible:outline-none"
            >
              지도에서 보기
            </button>
          )}
          {item.phone === null ? null : (
            <a
              href={`tel:${item.phone}`}
              aria-label={`${item.name} 전화 걸기`}
              className="inline-flex min-h-11 max-w-full items-center rounded-xl border border-emerald-700 px-4 py-2 text-sm font-bold break-all text-emerald-800 transition hover:bg-emerald-50 focus-visible:ring-4 focus-visible:ring-emerald-200 focus-visible:outline-none"
            >
              {item.phone}
            </a>
          )}
        </div>
      </article>
    </li>
  );
}
