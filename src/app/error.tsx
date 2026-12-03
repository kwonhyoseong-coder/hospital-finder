"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function ErrorPage({ error, unstable_retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">
          잠시 문제가 생겼어요
        </h1>
        <p className="mt-3 text-emerald-950/65">잠시 후 다시 시도해 주세요.</p>
        <button
          type="button"
          onClick={unstable_retry}
          className="mt-6 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
}
