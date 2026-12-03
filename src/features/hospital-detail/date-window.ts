export function hospitalDetailDateWindow(at: Date) {
  if (!Number.isFinite(at.getTime())) throw new TypeError("invalid clock");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((item) => item.type === type)?.value);
  const start = new Date(
    Date.UTC(part("year"), part("month") - 1, part("day")),
  );
  const format = (date: Date) => date.toISOString().slice(0, 10);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 30);
  return { from: format(start), to: format(end) };
}
