export type Entry = {
  id: string;
  date: string;          // "YYYY-MM-DD"
  start: string;         // "HH:mm"
  end: string;           // "HH:mm"
  breakMinutes: number;
  note?: string;
  minutes: number;       // worked minutes after break; convert to hours only for display
  status: "Submitted";
};