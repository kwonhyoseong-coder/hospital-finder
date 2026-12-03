"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { markSearchReturnEligible } from "@/features/hospital-search/search-return-snapshot";

export function SearchReturnLink({ children }: { children: ReactNode }) {
  return (
    <Link
      href="/search"
      onClick={() => markSearchReturnEligible()}
      className="font-bold text-emerald-800"
    >
      {children}
    </Link>
  );
}
