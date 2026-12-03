export type HospitalDetailErrorCode =
  | "INVALID_HOSPITAL_ID"
  | "HOSPITAL_NOT_FOUND"
  | "DATABASE_ERROR"
  | "INTERNAL_ERROR";
const details: Record<
  HospitalDetailErrorCode,
  { status: 400 | 404 | 500; message: string }
> = {
  INVALID_HOSPITAL_ID: { status: 400, message: "병원 ID가 올바르지 않습니다." },
  HOSPITAL_NOT_FOUND: { status: 404, message: "병원 정보를 찾을 수 없습니다." },
  DATABASE_ERROR: { status: 500, message: "병원 정보를 불러오지 못했습니다." },
  INTERNAL_ERROR: { status: 500, message: "서버 오류가 발생했습니다." },
};
export class HospitalDetailError extends Error {
  constructor(readonly code: HospitalDetailErrorCode) {
    super(details[code].message);
    this.name = "HospitalDetailError";
  }
}
export const isHospitalDetailError = (
  value: unknown,
): value is HospitalDetailError => value instanceof HospitalDetailError;
export const getHospitalDetailErrorDetails = (code: HospitalDetailErrorCode) =>
  details[code];
