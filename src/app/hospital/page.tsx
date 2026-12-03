import type { Metadata } from "next";
import { Suspense } from "react";

import { HospitalDetailClient } from "@/features/hospital-detail/hospital-detail-client";

export const metadata: Metadata = { title: "병원 상세 | 병원찾아줘" };

export default function HospitalPage() {
  return (
    <Suspense
      fallback={
        <main className="p-6" role="status">
          병원 정보를 불러오고 있어요.
        </main>
      }
    >
      <HospitalDetailClient />
    </Suspense>
  );
}
