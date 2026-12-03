import {
  decodeHospitalSearchCursor,
  encodeHospitalSearchCursor,
} from "@/features/hospital-search/cursor";
import type {
  HospitalSearchItem,
  HospitalSearchQuery,
  HospitalSearchRepository,
  HospitalSearchResult,
  SearchHospitalRow,
} from "@/features/hospital-search/types";

function mapHospitalSearchItem(row: SearchHospitalRow): HospitalSearchItem {
  return {
    id: row.id,
    name: row.name,
    roadAddress: row.address,
    phone: row.phone,
    latitude: row.latitude,
    longitude: row.longitude,
    distanceMeters: row.distance_meters,
    pediatricCapability: row.pediatric_capability,
    isMoonlight: row.is_moonlight,
    openStatus: row.operating_status,
  };
}

export async function searchHospitals(
  query: HospitalSearchQuery,
  repository: HospitalSearchRepository,
): Promise<HospitalSearchResult> {
  const cursor =
    query.cursor === undefined
      ? undefined
      : decodeHospitalSearchCursor(query.cursor, query.radiusMeters);

  const rows = await repository({
    latitude: query.latitude,
    longitude: query.longitude,
    radiusMeters: query.radiusMeters,
    limit: query.limit,
    ...(query.at === undefined ? {} : { at: query.at }),
    ...(query.pediatric === undefined ? {} : { pediatric: query.pediatric }),
    ...(query.moonlight === undefined ? {} : { moonlight: query.moonlight }),
    ...(cursor === undefined ? {} : { cursor }),
  });

  const hasNext = rows.length > query.limit;
  const includedRows = rows.slice(0, query.limit);
  const cursorRow = hasNext ? includedRows.at(-1) : undefined;

  return {
    items: includedRows.map(mapHospitalSearchItem),
    pageInfo: {
      hasNext,
      nextCursor:
        cursorRow === undefined
          ? null
          : encodeHospitalSearchCursor({
              v: 1,
              distanceMeters: cursorRow.distance_meters,
              hospitalId: cursorRow.id,
            }),
    },
  };
}
