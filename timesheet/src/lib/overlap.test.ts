import { findOverlap } from "./overlap";
import { Entry } from "./types";

const existing: Entry = {
  id: "a", date: "2026-12-21", start: "09:00", end: "12:00",
  breakMinutes: 0, minutes: 180, status: "Submitted",
};
const input = (date: string, start: string, end: string) => ({ date, start, end });

test("overlapping range on same date is found", () => {
  expect(findOverlap(input("2026-12-21", "11:00", "14:00"), [existing])).toBe(existing);
});
test("identical range is found", () => {
  expect(findOverlap(input("2026-12-21", "09:00", "12:00"), [existing])).toBe(existing);
});
test("range fully inside is found", () => {
  expect(findOverlap(input("2026-12-21", "10:00", "11:00"), [existing])).toBe(existing);
});
test("range that fully contains the existing one is found", () => {
  expect(findOverlap(input("2026-12-21", "08:00", "13:00"), [existing])).toBe(existing);
});
test("back-to-back shifts are allowed", () => {
  expect(findOverlap(input("2026-12-21", "12:00", "17:00"), [existing])).toBeUndefined();
  expect(findOverlap(input("2026-12-21", "06:00", "09:00"), [existing])).toBeUndefined();
});
test("same times on a different date are allowed", () => {
  expect(findOverlap(input("2026-12-22", "09:00", "12:00"), [existing])).toBeUndefined();
});
test("invalid times never match", () => {
  expect(findOverlap(input("2026-12-21", "", ""), [existing])).toBeUndefined();
});