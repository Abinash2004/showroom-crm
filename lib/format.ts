import { APP_TIMEZONE, APP_TZ_OFFSET_MINUTES } from "@/lib/constants";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: APP_TIMEZONE });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: APP_TIMEZONE });
const stampDayFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: APP_TIMEZONE });
const stampTimeFmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: APP_TIMEZONE });
const cardTimeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: APP_TIMEZONE });

export const formatDate = (iso: string): string => dateFmt.format(new Date(iso));

export function formatStamp(iso: string): string {
  const d = new Date(iso);
  return `${stampDayFmt.format(d)} | ${stampTimeFmt.format(d)}`;
}

export function formatCardStamp(iso: string): string {
  const d = new Date(iso);
  return `${stampDayFmt.format(d)} | ${cardTimeFmt.format(d)}`;
}
export const formatDateTime = (iso: string): string => dateTimeFmt.format(new Date(iso));
const shortDateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const shortDateYearFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatShortDate = (isoDay: string, refYear?: string): string => {
  const d = new Date(`${isoDay}T00:00:00.000Z`);
  return refYear && isoDay.slice(0, 4) !== refYear ? shortDateYearFmt.format(d) : shortDateFmt.format(d);
};
export function formatPhone(phone: string): string {
  return /^\d{10}$/.test(phone) ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone;
}

export const todayInputDate = (): string => new Date(Date.now() + APP_TZ_OFFSET_MINUTES * 60_000).toISOString().slice(0, 10);
export function formatAgo(iso: string, nowMs: number): string {
  const minutes = Math.floor((nowMs - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return formatDateTime(iso);
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const suffix = ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? "") : "";
  return (first + last).toUpperCase() || "?";
}
