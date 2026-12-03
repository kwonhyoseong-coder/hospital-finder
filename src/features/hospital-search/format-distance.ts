export function formatHospitalDistance(distanceMeters: number): string {
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) {
    throw new RangeError("distanceMeters must be finite and nonnegative");
  }

  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters).toLocaleString("ko-KR")}m`;
  }

  const kilometres = Math.round(distanceMeters / 100) / 10;
  return `${kilometres.toLocaleString("ko-KR", {
    maximumFractionDigits: 1,
  })}km`;
}
