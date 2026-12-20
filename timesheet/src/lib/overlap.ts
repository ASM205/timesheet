import { Entry } from "./types";
import { FormInput, parseTime } from "./time";

/** Returns the first existing entry on the same date whose time range overlaps the input */
export function findOverlap(
  input: Pick<FormInput, "date" | "start" | "end">,
  entries: Entry[]
): Entry | undefined {
  const s = parseTime(input.start);
  const e = parseTime(input.end);
  if (s === null || e === null) return undefined;

  return entries.find((x) => {
    if (x.date !== input.date) return false;
    const xs = parseTime(x.start);
    const xe = parseTime(x.end);
    if (xs === null || xe === null) return false;
    return s < xe && xs < e; // ranges are [start, end), so touching is fine
  });
}