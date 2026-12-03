export const HOSPITAL_SEARCH_QUERY_KEYS = [
  "lat",
  "lng",
  "radius",
  "limit",
  "cursor",
  "pediatric",
  "moonlight",
  "at",
] as const;

export const HOSPITAL_SEARCH_DEFAULT_RADIUS = 5_000;
export const HOSPITAL_SEARCH_MAX_RADIUS = 50_000;
export const HOSPITAL_SEARCH_DEFAULT_LIMIT = 20;
export const HOSPITAL_SEARCH_MAX_LIMIT = 100;
export const HOSPITAL_SEARCH_CURSOR_MAX_LENGTH = 512;

export const PEDIATRIC_CAPABILITIES = [
  "CONFIRMED",
  "NOT_CONFIRMED",
  "UNKNOWN",
] as const;
export const HOSPITAL_OPERATING_STATUSES = [
  "OPEN",
  "CLOSED",
  "UNKNOWN",
] as const;
