import type { Database } from "@/types/database.types";

export type SearchHospitalsArgs =
  Database["public"]["Functions"]["search_hospitals"]["Args"];

type GeneratedSearchHospitalRow =
  Database["public"]["Functions"]["search_hospitals"]["Returns"][number];

export type SearchHospitalRow = Omit<
  GeneratedSearchHospitalRow,
  | "phone"
  | "pediatric_source"
  | "pediatric_verified_at"
  | "is_moonlight"
  | "moonlight_source"
  | "moonlight_verified_at"
  | "source_updated_at"
> & {
  phone: string | null;
  pediatric_source: string | null;
  pediatric_verified_at: string | null;
  is_moonlight: boolean | null;
  moonlight_source: string | null;
  moonlight_verified_at: string | null;
  source_updated_at: string | null;
};

export type HospitalSearchQuery = {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  limit: number;
  cursor?: string;
  pediatric?: boolean;
  moonlight?: boolean;
  at?: string;
};

export type HospitalSearchCursorPayload = {
  v: 1;
  distanceMeters: number;
  hospitalId: string;
};

export type HospitalRepositoryInput = Omit<HospitalSearchQuery, "cursor"> & {
  cursor?: HospitalSearchCursorPayload;
};

export type HospitalSearchRepository = (
  input: HospitalRepositoryInput,
) => Promise<readonly SearchHospitalRow[]>;

export type HospitalSearchItem = {
  id: string;
  name: string;
  roadAddress: string;
  phone: string | null;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  pediatricCapability: "CONFIRMED" | "NOT_CONFIRMED" | "UNKNOWN";
  isMoonlight: boolean | null;
  openStatus: "OPEN" | "CLOSED" | "UNKNOWN";
};

export type HospitalSearchResult = {
  items: HospitalSearchItem[];
  pageInfo: {
    hasNext: boolean;
    nextCursor: string | null;
  };
};

export type HospitalSearchSuccessEnvelope = {
  success: true;
  data: HospitalSearchResult;
};

export type HospitalSearchErrorEnvelope = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};
