import { Entry } from "./types";
import { weekStart } from "./time";

export type WeekGroup = {
  weekStart: string; // Monday, "YYYY-MM-DD"
  weekEnd: string;   // Sunday
  totalMinutes: number;
  entries: Entry[];
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Add days to a "YYYY-MM-DD" string using UTC parts (no timezone drift) */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Today as "YYYY-MM-DD" in the device's local time */
export function todayString(): string {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, "0");
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}

/** "2026-12-21" -> "21 Dec" */
export function formatShort(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** "2026-12-21" -> "Mon 21 Dec" */
export function formatDay(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[dow]} ${d} ${MONTHS[m - 1]}`;
}

/** Group entries by Mon-Sun week, newest week first, newest day first inside */
export function groupByWeek(entries: Entry[]): WeekGroup[] {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const key = weekStart(e.date);
    const list = map.get(key);
    if (list) list.push(e);
    else map.set(key, [e]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([start, list]) => ({
      weekStart: start,
      weekEnd: addDays(start, 6),
      totalMinutes: list.reduce((sum, e) => sum + e.minutes, 0),
      entries: [...list].sort((a, b) =>
        a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.start < b.start ? 1 : -1
      ),
    }));
}