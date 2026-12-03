import { dayName, formatHours } from "./format-hours";
import { SearchReturnLink } from "./search-return-link";
import type { HospitalDetail } from "./types";
const status = {
  OPEN: "진료 중으로 예상",
  CLOSED: "진료 종료로 예상",
  UNKNOWN: "진료 여부 확인 필요",
} as const;
export function HospitalDetailView({ detail }: { detail: HospitalDetail }) {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6">
      <SearchReturnLink>← 병원 검색</SearchReturnLink>
      <article className="mt-6 space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-emerald-950 sm:text-5xl">
            {detail.name}
          </h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold">
              {status[detail.openStatus]}
            </span>
            {detail.pediatricCapability === "CONFIRMED" && (
              <span className="rounded-full bg-sky-100 px-3 py-1">
                소아 진료
              </span>
            )}
            {detail.isMoonlight === true && (
              <span className="rounded-full bg-indigo-100 px-3 py-1">
                달빛어린이병원
              </span>
            )}
          </div>
          <p className="mt-4">{detail.roadAddress}</p>
          {detail.phone && (
            <a
              href={`tel:${detail.phone}`}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 font-bold text-white"
            >
              {detail.phone} 전화하기
            </a>
          )}
        </header>
        <section>
          <h2 className="text-xl font-bold">현재 운영상태</h2>
          <p className="mt-2">{status[detail.openStatus]}</p>
          <p className="mt-2 text-sm">
            진료시간은 변경될 수 있으니 방문 전 병원에 확인하세요.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold">주간 운영시간</h2>
          {detail.regularHours.length ? (
            <ul className="mt-3 space-y-2">
              {detail.regularHours.map((row) => (
                <li key={row.dayOfWeek}>
                  {dayName(row.dayOfWeek)} ·{" "}
                  {formatHours(row.opensAt, row.closesAt, row.spansNextDay)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">등록된 주간 운영시간이 없습니다.</p>
          )}
        </section>
        <section>
          <h2 className="text-xl font-bold">예외 운영시간</h2>
          <p className="mt-2 text-sm">
            예외 운영시간은 같은 날짜의 일반 운영시간보다 우선합니다.
          </p>
          {detail.specialHours.length ? (
            <ul className="mt-3 space-y-2">
              {detail.specialHours.map((row) => (
                <li key={row.serviceDate}>
                  {row.serviceDate} ·{" "}
                  {row.isClosed
                    ? "휴진"
                    : formatHours(
                        row.opensAt ?? "",
                        row.closesAt ?? "",
                        row.spansNextDay,
                      )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">
              향후 30일 내 등록된 예외 운영시간이 없습니다.
            </p>
          )}
        </section>
        <footer className="border-t pt-6 text-sm">
          <p>출처: {detail.source.name}</p>
          <p>업데이트: {detail.source.updatedAt ?? "원천 갱신시각 미제공"}</p>
          <p className="mt-2">의료 정보는 방문 전 병원에 직접 확인하세요.</p>
        </footer>
      </article>
    </main>
  );
}
