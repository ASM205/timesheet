import AsyncStorage from "@react-native-async-storage/async-storage";
import { Entry } from "./types";

const KEY = "timesheet:entries:v1";

// TypeScript types vanish at runtime, so check the shape of what we read back.
function isEntry(x: any): x is Entry {
  return (
    x &&
    typeof x.id === "string" &&
    typeof x.date === "string" &&
    typeof x.start === "string" &&
    typeof x.end === "string" &&
    typeof x.breakMinutes === "number" &&
    typeof x.minutes === "number" &&
    x.status === "Submitted"
  );
}

export async function loadEntries(): Promise<Entry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return []; // corrupted or unreadable data: start fresh rather than crash
  }
}

export async function saveEntries(entries: Entry[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}