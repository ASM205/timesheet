export type FormInput = {
  date: string;          // "YYYY-MM-DD"
  start: string;         // "HH:mm"
  end: string;           // "HH:mm"
  breakMinutes: string;  // raw text from the input
  note: string;
};

export type FormErrors = Partial<Record<keyof FormInput, string>>;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "09:30" -> 570, or null if not a valid 24h time */
export function parseTime(t: string): number | null {
  const m = TIME_RE.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Rejects things like "2026-02-30" by checking the date round-trips */
export function isValidDate(d: string): boolean {
  const m = DATE_RE.exec(d);
  if (!m) return false;
  const [y, mo, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, day));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === mo - 1 &&
    dt.getUTCDate() === day
  );
}

/** Worked minutes after the unpaid break; null if either time is invalid */
export function calcMinutes(
  start: string,
  end: string,
  breakMin: number
): number | null {
  const s = parseTime(start);
  const e = parseTime(end);
  if (s === null || e === null) return null;
  return e - s - breakMin;
}

export function validateEntry(input: FormInput, today: string = todayString()): FormErrors {
  const errors: FormErrors = {};

  if (!input.date.trim()) errors.date = "Date is required";
  else if (!isValidDate(input.date)) errors.date = "Enter a valid date (YYYY-MM-DD)";
  else if (input.date > today) errors.date = "Date can't be in the future";

  if (!input.date.trim()) errors.date = "Date is required";
  else if (!isValidDate(input.date)) errors.date = "Enter a valid date (YYYY-MM-DD)";

  const s = parseTime(input.start);
  const e = parseTime(input.end);
  if (!input.start.trim()) errors.start = "Start time is required";
  else if (s === null) errors.start = "Enter a valid time (HH:mm)";
  if (!input.end.trim()) errors.end = "End time is required";
  else if (e === null) errors.end = "Enter a valid time (HH:mm)";

  let breakMin: number | null = null;
  if (!input.breakMinutes.trim()) errors.breakMinutes = "Break is required (enter 0 for none)";
  else if (!/^\d+$/.test(input.breakMinutes.trim()))
    errors.breakMinutes = "Break must be a whole number of minutes";
  else breakMin = Number(input.breakMinutes.trim());

  if (s !== null && e !== null) {
    if (e <= s) errors.end = "End time must be after start time";
    else if (breakMin !== null && breakMin >= e - s)
      errors.breakMinutes = "Break must be shorter than the shift";
  }
  return errors;
}

/** Monday of the week containing `date` (Mon-Sun weeks), as "YYYY-MM-DD" */
export function weekStart(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const offset = (dt.getUTCDay() + 6) % 7; // Mon=0 ... Sun=6
  dt.setUTCDate(dt.getUTCDate() - offset);
  return dt.toISOString().slice(0, 10);
}

/** 450 -> "7h 30m", 480 -> "8h", 45 -> "45m" */
export function formatHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
/** Today as "YYYY-MM-DD" in the device's local time */
export function todayString(): string {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, "0");
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}