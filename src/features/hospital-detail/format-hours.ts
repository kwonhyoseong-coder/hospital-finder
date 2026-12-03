const days = [
  "일요일",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
] as const;
export const dayName = (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => days[day];
export function formatHours(opens: string, closes: string, overnight: boolean) {
  if (overnight && opens.startsWith("00:00") && closes.startsWith("00:00"))
    return "24시간";
  return `${opens.slice(0, 5)}–${closes.slice(0, 5)}${overnight ? " (다음 날 종료)" : ""}`;
}
