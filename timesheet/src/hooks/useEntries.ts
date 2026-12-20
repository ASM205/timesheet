import { useCallback, useEffect, useState } from "react";
import { Entry } from "../lib/types";
import { loadEntries, saveEntries } from "../lib/storage";
import { calcMinutes, FormInput } from "../lib/time";

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load once on mount
  useEffect(() => {
    loadEntries().then((e) => {
      setEntries(e);
      setLoaded(true);
    });
  }, []);

  // Save whenever entries change, but never before the initial load finishes,
  // otherwise the empty starting array would overwrite saved data.
  useEffect(() => {
    if (loaded) saveEntries(entries).catch(() => {});
  }, [entries, loaded]);

  // Assumes the input has already passed validateEntry
  const addEntry = useCallback((input: FormInput) => {
    const minutes = calcMinutes(input.start, input.end, Number(input.breakMinutes)) ?? 0;
    const entry: Entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: input.date,
      start: input.start,
      end: input.end,
      breakMinutes: Number(input.breakMinutes),
      note: input.note.trim() || undefined,
      minutes,
      status: "Submitted",
    };
    setEntries((prev) => [entry, ...prev]);
  }, []);

  return { entries, loaded, addEntry };
}