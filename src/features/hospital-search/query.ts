import { z } from "zod";

import {
  HOSPITAL_SEARCH_DEFAULT_LIMIT,
  HOSPITAL_SEARCH_DEFAULT_RADIUS,
  HOSPITAL_SEARCH_MAX_LIMIT,
  HOSPITAL_SEARCH_MAX_RADIUS,
  HOSPITAL_SEARCH_QUERY_KEYS,
} from "@/features/hospital-search/contract";
import { HospitalSearchError } from "@/features/hospital-search/errors";
import type { HospitalSearchQuery } from "@/features/hospital-search/types";

const decimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const integerPattern = /^[+-]?\d+$/;

const numericString = (minimum: number, maximum: number) =>
  z
    .string()
    .refine((value) => decimalPattern.test(value))
    .transform(Number)
    .pipe(z.number().finite().min(minimum).max(maximum));

const querySchema = z
  .object({
    lat: numericString(-90, 90),
    lng: numericString(-180, 180),
    radius: numericString(
      Number.MIN_VALUE,
      HOSPITAL_SEARCH_MAX_RADIUS,
    ).optional(),
    limit: z
      .string()
      .refine((value) => integerPattern.test(value))
      .transform(Number)
      .pipe(z.number().int().min(1).max(HOSPITAL_SEARCH_MAX_LIMIT))
      .optional(),
    cursor: z.string().min(1).optional(),
    pediatric: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    moonlight: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    at: z.iso.datetime({ offset: true }).optional(),
  })
  .strict();

const allowedKeys = new Set<string>(HOSPITAL_SEARCH_QUERY_KEYS);

export function parseHospitalSearchQuery(
  searchParams: URLSearchParams,
): HospitalSearchQuery {
  const raw: Record<string, string> = {};

  for (const [key, value] of searchParams) {
    if (!allowedKeys.has(key) || Object.hasOwn(raw, key)) {
      throw new HospitalSearchError("INVALID_QUERY");
    }

    raw[key] = value;
  }

  const parsed = querySchema.safeParse(raw);

  if (!parsed.success) {
    throw new HospitalSearchError("INVALID_QUERY");
  }

  return {
    latitude: parsed.data.lat,
    longitude: parsed.data.lng,
    radiusMeters: parsed.data.radius ?? HOSPITAL_SEARCH_DEFAULT_RADIUS,
    limit: parsed.data.limit ?? HOSPITAL_SEARCH_DEFAULT_LIMIT,
    ...(parsed.data.cursor === undefined ? {} : { cursor: parsed.data.cursor }),
    ...(parsed.data.pediatric === undefined
      ? {}
      : { pediatric: parsed.data.pediatric }),
    ...(parsed.data.moonlight === undefined
      ? {}
      : { moonlight: parsed.data.moonlight }),
    ...(parsed.data.at === undefined ? {} : { at: parsed.data.at }),
  };
}
