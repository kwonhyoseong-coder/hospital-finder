import { z } from "zod";

import { HospitalSearchError } from "@/features/hospital-search/errors";
import type {
  HospitalRepositoryInput,
  HospitalSearchRepository,
  SearchHospitalsArgs,
} from "@/features/hospital-search/types";

const searchHospitalRowSchema = z
  .object({
    id: z.uuid(),
    source_id: z.string(),
    name: z.string(),
    address: z.string(),
    phone: z.string().nullable(),
    latitude: z.number().finite(),
    longitude: z.number().finite(),
    source_name: z.string(),
    source_url: z.string(),
    source_updated_at: z.string().nullable(),
    pediatric_capability: z.enum(["CONFIRMED", "NOT_CONFIRMED", "UNKNOWN"]),
    pediatric_source: z.string().nullable(),
    pediatric_verified_at: z.string().nullable(),
    is_moonlight: z.boolean().nullable(),
    moonlight_source: z.string().nullable(),
    moonlight_verified_at: z.string().nullable(),
    operating_status: z.enum(["OPEN", "CLOSED", "UNKNOWN"]),
    distance_meters: z.number().finite().min(0),
  })
  .strict();

const searchHospitalRowsSchema = z.array(searchHospitalRowSchema);

export type SearchHospitalsRpcClient = {
  rpc: (
    name: "search_hospitals",
    args: SearchHospitalsArgs,
  ) => PromiseLike<{ data: unknown; error: unknown }>;
};

function buildSearchHospitalsArgs(
  input: HospitalRepositoryInput,
): SearchHospitalsArgs {
  return {
    p_latitude: input.latitude,
    p_longitude: input.longitude,
    p_radius_meters: input.radiusMeters,
    p_result_limit: input.limit,
    ...(input.at === undefined ? {} : { p_at: input.at }),
    ...(input.pediatric === undefined ? {} : { p_pediatric: input.pediatric }),
    ...(input.moonlight === undefined ? {} : { p_moonlight: input.moonlight }),
    ...(input.cursor === undefined
      ? {}
      : {
          p_cursor_distance_meters: input.cursor.distanceMeters,
          p_cursor_id: input.cursor.hospitalId,
        }),
  };
}

export function createHospitalSearchRepository(
  client: SearchHospitalsRpcClient,
): HospitalSearchRepository {
  return async (input) => {
    const { data, error } = await client.rpc(
      "search_hospitals",
      buildSearchHospitalsArgs(input),
    );

    if (error !== null) {
      throw new HospitalSearchError("DATABASE_ERROR");
    }

    const parsed = searchHospitalRowsSchema.safeParse(data);

    if (!parsed.success) {
      throw new HospitalSearchError("DATABASE_ERROR");
    }

    return parsed.data;
  };
}
