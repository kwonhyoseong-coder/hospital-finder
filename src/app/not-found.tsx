import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 text-center">
      <div>
        <p className="text-sm font-bold tracking-widest text-emerald-600">
          404
        </p>
        <h1 className="mt-3 text-2xl font-bold text-emerald-950">
          페이지를 찾을 수 없어요
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
