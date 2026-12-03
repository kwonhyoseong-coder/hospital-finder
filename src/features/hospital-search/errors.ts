export const HOSPITAL_SEARCH_ERROR_CODES = [
  "INVALID_QUERY",
  "INVALID_CURSOR",
  "CONFIGURATION_ERROR",
  "DATABASE_ERROR",
  "INTERNAL_ERROR",
] as const;

export type HospitalSearchErrorCode =
  (typeof HOSPITAL_SEARCH_ERROR_CODES)[number];

const ERROR_DETAILS: Record<
  HospitalSearchErrorCode,
  { status: 400 | 500; message: string }
> = {
  INVALID_QUERY: {
    status: 400,
    message: "요청 쿼리가 올바르지 않습니다.",
  },
  INVALID_CURSOR: {
    status: 400,
    message: "요청 커서가 올바르지 않습니다.",
  },
  CONFIGURATION_ERROR: {
    status: 500,
    message: "서버 설정 오류가 발생했습니다.",
  },
  DATABASE_ERROR: {
    status: 500,
    message: "병원 정보를 불러오지 못했습니다.",
  },
  INTERNAL_ERROR: {
    status: 500,
    message: "서버 오류가 발생했습니다.",
  },
};

export class HospitalSearchError extends Error {
  readonly code: HospitalSearchErrorCode;

  constructor(code: HospitalSearchErrorCode) {
    super(ERROR_DETAILS[code].message);
    this.name = "HospitalSearchError";
    this.code = code;
  }
}

export function getHospitalSearchErrorDetails(code: HospitalSearchErrorCode) {
  return ERROR_DETAILS[code];
}

export function isHospitalSearchError(
  error: unknown,
): error is HospitalSearchError {
  return error instanceof HospitalSearchError;
}
