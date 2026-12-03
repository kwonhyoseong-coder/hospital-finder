import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { HospitalDetailError } from "./errors";
import type { HospitalDetailRepository } from "./types";

export function createHospitalDetailRepository(
  client: SupabaseClient<Database>,
): HospitalDetailRepository {
  return async ({ hospitalId, at, specialFrom, specialTo }) => {
    const hospitalResult = await client
      .from("hospitals")
      .select(
        "id,name,address,phone,latitude,longitude,pediatric_capability,is_moonlight,source_name,source_url,source_updated_at",
      )
      .eq("id", hospitalId)
      .maybeSingle();
    if (hospitalResult.error) throw new HospitalDetailError("DATABASE_ERROR");
    if (hospitalResult.data === null) return { kind: "NOT_FOUND" };
    const [regular, special, status] = await Promise.all([
      client
        .from("hospital_regular_hours")
        .select("day_of_week,opens_at,closes_at,spans_next_day")
        .eq("hospital_id", hospitalId)
        .order("day_of_week", { ascending: true })
        .limit(7),
      client
        .from("hospital_special_hours")
        .select("service_date,is_closed,opens_at,closes_at,spans_next_day")
        .eq("hospital_id", hospitalId)
        .gte("service_date", specialFrom)
        .lte("service_date", specialTo)
        .order("service_date", { ascending: true })
        .limit(31),
      client.rpc("hospital_operating_status_at", {
        p_hospital_id: hospitalId,
        p_at: at,
      }),
    ]);
    if (regular.error || special.error || status.error)
      throw new HospitalDetailError("DATABASE_ERROR");
    return {
      kind: "FOUND",
      hospital: hospitalResult.data,
      regularHours: regular.data,
      specialHours: special.data,
      status: status.data as unknown,
    };
  };
}
