import type { MemoryLocation } from "@/features/hospital-search/search-machine";

export const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 30_000,
};

export type LocationErrorKind =
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "UNSUPPORTED"
  | "UNKNOWN";

export const LOCATION_ERROR_MESSAGES: Record<LocationErrorKind, string> = {
  PERMISSION_DENIED: "위치 권한이 필요합니다.",
  POSITION_UNAVAILABLE: "현재 위치를 확인할 수 없습니다.",
  TIMEOUT: "위치 확인 시간이 초과되었습니다.",
  UNSUPPORTED: "이 브라우저에서는 위치 기능을 사용할 수 없습니다.",
  UNKNOWN: "위치를 확인하는 중 문제가 발생했습니다.",
};

export function mapGeolocationError(error: {
  code?: unknown;
}): LocationErrorKind {
  switch (error.code) {
    case 1:
      return "PERMISSION_DENIED";
    case 2:
      return "POSITION_UNAVAILABLE";
    case 3:
      return "TIMEOUT";
    default:
      return "UNKNOWN";
  }
}

export function toMemoryLocation(
  position: GeolocationPosition,
): MemoryLocation {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}
