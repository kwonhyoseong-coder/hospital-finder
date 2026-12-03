import type { Metadata } from "next";
import Link from "next/link";

import { BrowserSearch } from "@/features/hospital-search/browser-search";

export const metadata: Metadata = {
  title: "주변 병원 찾기 | 병원찾아줘",
  description: "현재 위치를 기준으로 주변의 공개 병원 정보를 확인하세요.",
};

export default function SearchPage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-32 -z-10 h-80 w-80 rounded-full bg-emerald-200/45 blur-3xl"
      />
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 focus-visible:ring-4 focus-visible:ring-emerald-200 focus-visible:outline-none"
        >
          ← 홈으로
        </Link>

        <header className="mt-6">
          <p className="text-sm font-bold tracking-wide text-emerald-700">
            현재 위치 기반 검색
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-bold tracking-[-0.035em] text-emerald-950 sm:text-5xl">
            내 주변 병원 찾기
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-950/70">
            위치 권한은 검색 버튼을 누를 때만 요청합니다. 내 위치는 검색 중
            메모리에만 사용하며 저장하거나 화면 주소에 남기지 않습니다.
          </p>
        </header>

        <div className="mt-8">
          <BrowserSearch />
        </div>
      </div>
    </main>
  );
}
