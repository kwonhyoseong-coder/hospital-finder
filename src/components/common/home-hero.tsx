import Link from "next/link";

export function HomeHero() {
  return (
    <main className="relative isolate flex min-h-screen items-center overflow-hidden px-5 py-16 sm:px-8">
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl sm:h-96 sm:w-96"
      />
      <div className="mx-auto w-full max-w-5xl">
        <section className="max-w-2xl" aria-labelledby="service-title">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 shadow-sm backdrop-blur">
            <span
              aria-hidden="true"
              className="relative block h-7 w-7 rounded-lg bg-emerald-600 before:absolute before:inset-x-1.5 before:top-3 before:h-1 before:rounded-full before:bg-white after:absolute after:inset-y-1.5 after:left-3 after:w-1 after:rounded-full after:bg-white"
            />
            <span className="text-sm font-semibold tracking-tight text-emerald-950">
              가까운 병원을 더 쉽게
            </span>
          </div>

          <h1
            id="service-title"
            className="text-5xl leading-[1.08] font-bold tracking-[-0.055em] text-emerald-950 sm:text-7xl"
          >
            병원찾아줘
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 font-medium text-emerald-950/70 sm:text-2xl sm:leading-10">
            내 주변에서 지금 진료 가능한 병원을 찾아보세요.
          </p>

          <div className="mt-10 rounded-3xl border border-white/80 bg-white/70 p-5 shadow-[0_24px_70px_-28px_rgba(6,78,59,0.35)] backdrop-blur sm:p-7">
            <p className="text-sm leading-6 text-emerald-950/65">
              “병원 검색 서비스는 준비 중입니다”라는 안내를 마치고, 이제 내 주변
              병원을 찾을 수 있어요. 위치 권한은 검색 버튼을 누를 때만 요청하며,
              내 위치는 저장하지 않아요.
            </p>
            <Link
              href="/search"
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-2xl bg-emerald-700 px-6 py-3 text-base font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-800 focus-visible:ring-4 focus-visible:ring-emerald-300 focus-visible:outline-none"
            >
              내 주변 병원 찾기
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
