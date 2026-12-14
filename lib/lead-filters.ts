import { formatShortDate } from "@/lib/format";

const DAY_MS = 86_400_000;

export function shiftIsoDate(isoDay: string, days: number): string {
  return new Date(Date.parse(`${isoDay}T00:00:00.000Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export interface DatePreset {
  id: "today" | "yesterday" | "7d" | "month";
  label: string;
  from: string;
  to: string;
}

export function datePresets(today: string): DatePreset[] {
  const yesterday = shiftIsoDate(today, -1);
  return [
    { id: "today", label: "Today", from: today, to: today },
    { id: "yesterday", label: "Yesterday", from: yesterday, to: yesterday },
    { id: "7d", label: "Last 7 days", from: shiftIsoDate(today, -6), to: today },
    { id: "month", label: "This month", from: `${today.slice(0, 8)}01`, to: today },
  ];
}

export function matchPreset(presets: DatePreset[], from?: string, to?: string): DatePreset | undefined {
  if (!from || !to) return undefined;
  return presets.find((p) => p.from === from && p.to === to);
}

export function describeDateRange(from: string | undefined, to: string | undefined, today: string): string | undefined {
  const year = today.slice(0, 4);
  if (from && to) return from === to ? formatShortDate(from, year) : `${formatShortDate(from, year)} - ${formatShortDate(to, year)}`;
  if (from) return `From ${formatShortDate(from, year)}`;
  if (to) return `Until ${formatShortDate(to, year)}`;
  return undefined;
}

export const isoMonth = (isoDay: string): string => isoDay.slice(0, 7);

function splitMonth(month: string): [number, number] {
  const [y, m] = month.split("-").map(Number);
  return [y ?? 1970, m ?? 1];
}

export function shiftMonth(month: string, n: number): string {
  const [y, m] = splitMonth(month);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export function monthGrid(month: string): (string | null)[] {
  const [y, m] = splitMonth(month);
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export interface DayRange {
  from?: string;
  to?: string;
}

export function pickRangeDay(range: DayRange, day: string): DayRange {
  if (!range.from || range.to) return { from: day };
  return day < range.from ? { from: day, to: range.from } : { from: range.from, to: day };
}

export function resolveBranchId(branches: { id: string; isActive: boolean }[], ...candidates: (string | undefined)[]): string | undefined {
  const allowed = new Set(branches.map((b) => b.id));
  for (const id of candidates) if (id && allowed.has(id)) return id;
  return (branches.find((b) => b.isActive) ?? branches[0])?.id;
}
