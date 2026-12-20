import { parseTime, isValidDate, calcMinutes, validateEntry, weekStart, formatHours } from "./time";

const ok = { date: "2026-12-21", start: "09:00", end: "17:00", breakMinutes: "30", note: "" };

test("parseTime", () => {
  expect(parseTime("09:30")).toBe(570);
  expect(parseTime("24:00")).toBeNull();
  expect(parseTime("9:30")).toBeNull();
  expect(parseTime("")).toBeNull();
});

test("isValidDate", () => {
  expect(isValidDate("2026-12-20")).toBe(true);
  expect(isValidDate("2026-02-30")).toBe(false);
  expect(isValidDate("2028-02-29")).toBe(true);
  expect(isValidDate("20-12-2026")).toBe(false);
});

test("calcMinutes subtracts break", () => {
  expect(calcMinutes("09:00", "17:00", 30)).toBe(450);
  expect(calcMinutes("09:00", "17:00", 0)).toBe(480);
});

describe("validateEntry", () => {
  test("valid input has no errors", () => expect(validateEntry(ok)).toEqual({}));
  test("empty fields", () => {
    const e = validateEntry({ date: "", start: "", end: "", breakMinutes: "", note: "" });
    expect(Object.keys(e).sort()).toEqual(["breakMinutes", "date", "end", "start"]);
  });
  test("end before start", () => expect(validateEntry({ ...ok, end: "08:00" }).end).toBeDefined());
  test("end equals start", () => expect(validateEntry({ ...ok, end: "09:00" }).end).toBeDefined());
  test("break >= shift", () => expect(validateEntry({ ...ok, breakMinutes: "480" }).breakMinutes).toBeDefined());
  test("bad break values", () => {
    for (const b of ["-5", "12.5", "abc"])
      expect(validateEntry({ ...ok, breakMinutes: b }).breakMinutes).toBeDefined();
  });
});

describe("weekStart (Mon-Sun)", () => {
  test("Sunday belongs to the previous Monday", () => expect(weekStart("2026-12-20")).toBe("2026-12-14"));
  test("Monday is itself", () => expect(weekStart("2026-12-21")).toBe("2026-12-21"));
  test("crosses a month", () => expect(weekStart("2026-03-01")).toBe("2026-02-23"));
  test("crosses a year", () => expect(weekStart("2027-01-01")).toBe("2026-12-28"));
});

test("formatHours", () => {
  expect(formatHours(450)).toBe("7h 30m");
  expect(formatHours(480)).toBe("8h");
  expect(formatHours(45)).toBe("45m");
});