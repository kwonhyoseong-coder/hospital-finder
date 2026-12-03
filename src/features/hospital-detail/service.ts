import { z } from "zod";
import {
  HOSPITAL_DETAIL_CAPABILITIES,
  HOSPITAL_DETAIL_STATUSES,
} from "./contract";
import { hospitalDetailDateWindow } from "./date-window";
import { HospitalDetailError } from "./errors";
import type { HospitalDetail, HospitalDetailRepository } from "./types";
const hospital = z
  .object({
    id: z.uuid(),
    name: z.string(),
    address: z.string(),
    phone: z.string().nullable(),
    latitude: z.number().finite().nullable(),
    longitude: z.number().finite().nullable(),
    pediatric_capability: z.enum(HOSPITAL_DETAIL_CAPABILITIES),
    is_moonlight: z.boolean().nullable(),
    source_name: z.string(),
    source_url: z.url(),
    source_updated_at: z.string().nullable(),
  })
  .strict();
const regular = z
  .array(
    z
      .object({
        day_of_week: z.number().int().min(0).max(6),
        opens_at: z.string(),
        closes_at: z.string(),
        spans_next_day: z.boolean(),
      })
      .strict(),
  )
  .max(7);
const special = z
  .array(
    z
      .object({
        service_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        is_closed: z.boolean(),
        opens_at: z.string().nullable(),
        closes_at: z.string().nullable(),
        spans_next_day: z.boolean(),
      })
      .strict(),
  )
  .max(31);
export async function getHospitalDetail(
  id: string,
  repository: HospitalDetailRepository,
  clock: () => Date = () => new Date(),
): Promise<HospitalDetail> {
  const at = clock();
  const window = hospitalDetailDateWindow(at);
  const result = await repository({
    hospitalId: id,
    at: at.toISOString(),
    specialFrom: window.from,
    specialTo: window.to,
  });
  if (result.kind === "NOT_FOUND")
    throw new HospitalDetailError("HOSPITAL_NOT_FOUND");
  const h = hospital.safeParse(result.hospital),
    r = regular.safeParse(result.regularHours),
    s = special.safeParse(result.specialHours),
    status = z
      .enum(HOSPITAL_DETAIL_STATUSES)
      .nullable()
      .safeParse(result.status);
  if (
    !h.success ||
    !r.success ||
    !s.success ||
    !status.success ||
    status.data === null
  )
    throw new HospitalDetailError("DATABASE_ERROR");
  return {
    id: h.data.id,
    name: h.data.name,
    roadAddress: h.data.address,
    phone: h.data.phone,
    latitude: h.data.latitude,
    longitude: h.data.longitude,
    pediatricCapability: h.data.pediatric_capability,
    isMoonlight: h.data.is_moonlight,
    openStatus: status.data,
    regularHours: r.data.map((x) => ({
      dayOfWeek: x.day_of_week as 0 | 1 | 2 | 3 | 4 | 5 | 6,
      opensAt: x.opens_at,
      closesAt: x.closes_at,
      spansNextDay: x.spans_next_day,
    })),
    specialHours: s.data.map((x) => ({
      serviceDate: x.service_date,
      isClosed: x.is_closed,
      opensAt: x.opens_at,
      closesAt: x.closes_at,
      spansNextDay: x.spans_next_day,
    })),
    source: {
      name: h.data.source_name,
      url: h.data.source_url,
      updatedAt: h.data.source_updated_at,
    },
  };
}
