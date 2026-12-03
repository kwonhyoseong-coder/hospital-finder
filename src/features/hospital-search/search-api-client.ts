import {
  HOSPITAL_SEARCH_DEFAULT_LIMIT,
  HOSPITAL_SEARCH_DEFAULT_RADIUS,
} from "@/features/hospital-search/contract";
import {
  createHospitalSearchRepository,
  type SearchHospitalsRpcClient,
} from "@/features/hospital-search/repository";
import { searchHospitals } from "@/features/hospital-search/service";
import type { HospitalSearchResult } from "@/features/hospital-search/types";
import type {
  MemoryLocation,
  SearchFilters,
} from "@/features/hospital-search/search-machine";

export type BrowserSearchApiErrorKind = "REQUEST_FAILED" | "ABORTED";
export class BrowserSearchApiError extends Error {
  readonly kind: BrowserSearchApiErrorKind;
  constructor(kind: BrowserSearchApiErrorKind) {
    super(kind === "ABORTED" ? "request aborted" : "hospital search failed");
    this.name = "BrowserSearchApiError";
    this.kind = kind;
  }
}
export type BrowserSearchApiInput = {
  location: MemoryLocation;
  filters: SearchFilters;
  cursor?: string;
  signal: AbortSignal;
};
export type BrowserSearchApi = (
  input: BrowserSearchApiInput,
) => Promise<HospitalSearchResult>;

function isAbort(error: unknown, signal: AbortSignal): boolean {
  return (
    signal.aborted ||
    (typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "AbortError")
  );
}

export async function searchHospitalsFromBrowser(
  input: BrowserSearchApiInput,
  rpcClient?: SearchHospitalsRpcClient,
): Promise<HospitalSearchResult> {
  try {
    if (input.signal.aborted) throw new DOMException("aborted", "AbortError");
    const client =
      rpcClient ??
      (await import("@/lib/supabase/browser")).createBrowserSupabaseClient();
    const result = await searchHospitals(
      {
        latitude: input.location.latitude,
        longitude: input.location.longitude,
        radiusMeters: HOSPITAL_SEARCH_DEFAULT_RADIUS,
        limit: HOSPITAL_SEARCH_DEFAULT_LIMIT,
        ...(input.filters.pediatric ? { pediatric: true } : {}),
        ...(input.filters.moonlight ? { moonlight: true } : {}),
        ...(input.cursor === undefined ? {} : { cursor: input.cursor }),
      },
      createHospitalSearchRepository(client),
    );
    if (input.signal.aborted) throw new DOMException("aborted", "AbortError");
    return result;
  } catch (error: unknown) {
    throw new BrowserSearchApiError(
      isAbort(error, input.signal) ? "ABORTED" : "REQUEST_FAILED",
    );
  }
}

export function isBrowserSearchAbort(error: unknown): boolean {
  return error instanceof BrowserSearchApiError && error.kind === "ABORTED";
}
