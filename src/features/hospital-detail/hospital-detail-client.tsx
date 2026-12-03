"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";

import { HospitalDetailView } from "@/features/hospital-detail/hospital-detail-view";
import { SearchReturnLink } from "@/features/hospital-detail/search-return-link";
import { createHospitalDetailRepository } from "@/features/hospital-detail/repository";
import { getHospitalDetail } from "@/features/hospital-detail/service";
import type { HospitalDetail } from "@/features/hospital-detail/types";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

type DetailLoader = (id: string) => Promise<HospitalDetail>;

async function loadHospitalDetail(id: string): Promise<HospitalDetail> {
  return getHospitalDetail(
    id,
    createHospitalDetailRepository(createBrowserSupabaseClient()),
  );
}

export function HospitalDetailClient({
  loadDetail = loadHospitalDetail,
}: {
  loadDetail?: DetailLoader;
}) {
  const id = useSearchParams().get("id");
  const validId = z.uuid().safeParse(id).success;
  const [result, setResult] = useState<{
    id: string | null;
    detail: HospitalDetail | null;
    failed: boolean;
  }>({ id: null, detail: null, failed: false });

  useEffect(() => {
    let active = true;
    if (!validId)
      return () => {
        active = false;
      };
    void Promise.resolve()
      .then(() => loadDetail(id!))
      .then((value) => {
        if (active) setResult({ id, detail: value, failed: false });
      })
      .catch(() => {
        if (active) setResult({ id, detail: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [id, loadDetail, validId]);

  if (!validId || (result.id === id && result.failed))
    return (
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="text-2xl font-bold">병원 정보를 찾을 수 없습니다.</h1>
        <SearchReturnLink>검색으로 돌아가기</SearchReturnLink>
      </main>
    );
  if (result.id !== id || result.detail === null)
    return (
      <main className="mx-auto max-w-3xl p-6" role="status">
        병원 정보를 불러오고 있어요.
      </main>
    );
  return <HospitalDetailView detail={result.detail} />;
}
