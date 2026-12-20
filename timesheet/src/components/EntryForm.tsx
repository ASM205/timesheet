import { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { FormInput, FormErrors, validateEntry, calcMinutes, formatHours } from "../lib/time";
import EntryList from "./EntryList";
import { findOverlap } from "../lib/overlap";
import { Entry } from "../lib/types";

type Props = { entries: Entry[]; onSubmit: (input: FormInput) => void };



const pad = (n: number) => String(n).padStart(2, "0");

// The picker returns a local-time Date, so local getters are correct here.
const toDateString = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toTimeString = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function dateFromString(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function dateFromTime(s: string): Date {
  const [h, m] = s.split(":").map(Number);
  return new Date(2000, 0, 1, h || 9, m || 0);
}

const emptyForm = (): FormInput => ({
  date: toDateString(new Date()),
  start: "",
  end: "",
  breakMinutes: "",
  note: "",
});


export default function EntryForm({ entries, onSubmit }: Props) {
  const [form, setForm] = useState<FormInput>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
// Live preview. Empty break counts as 0; anything invalid shows "—" and the
// real error messages still only appear on submit.
const previewMinutes = useMemo(() => {
  const raw = form.breakMinutes.trim();
  const breakMin = raw === "" ? 0 : /^\d+$/.test(raw) ? Number(raw) : null;
  if (breakMin === null) return null;
  const m = calcMinutes(form.start, form.end, breakMin);
  return m !== null && m > 0 ? m : null;
}, [form.start, form.end, form.breakMinutes]);

const repeatLast = () => {
  const last = entries[0];
  if (!last) return;
  // Copy the times, break and note, but keep the date currently selected
  setForm((prev) => ({
    ...prev,
    start: last.start,
    end: last.end,
    breakMinutes: String(last.breakMinutes),
    note: last.note ?? "",
  }));
  setErrors({});
};
  // Update one field and clear its error
  const setField = (key: keyof FormInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const pickDate = () =>
    DateTimePickerAndroid.open({
      value: form.date ? dateFromString(form.date) : new Date(),
      mode: "date",
      onChange: (_e, selected) => selected && setField("date", toDateString(selected)),
    });

  const pickTime = (key: "start" | "end") =>
    DateTimePickerAndroid.open({
      value: dateFromTime(form[key]),
      mode: "time",
      is24Hour: true,
      onChange: (_e, selected) => selected && setField(key, toTimeString(selected)),
    });

const handleSubmit = () => {
  const found = validateEntry(form);
  // Only check overlap once the basic fields are valid
  if (Object.keys(found).length === 0) {
    const clash = findOverlap(form, entries);
    if (clash) found.end = `Overlaps an existing entry (${clash.start}–${clash.end})`;
  }
  setErrors(found);
  if (Object.keys(found).length > 0) return;
  onSubmit(form);
  setForm((prev) => ({ ...emptyForm(), date: prev.date }));
};

  return (
    
    <View style={styles.card}>
      <Text style={styles.title}>New timesheet</Text>
      {entries.length > 0 && (
  <Pressable onPress={repeatLast} accessibilityRole="button">
    <Text style={styles.link}>↻ Repeat last shift ({entries[0].start}–{entries[0].end})</Text>
  </Pressable>
)}

      <Text style={styles.label}>Date</Text>
      <Pressable style={[styles.input, errors.date && styles.inputError]} onPress={pickDate}>
        <Text>{form.date || "Select date"}</Text>
      </Pressable>
      {errors.date && <Text style={styles.error}>{errors.date}</Text>}

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Start</Text>
          <Pressable style={[styles.input, errors.start && styles.inputError]} onPress={() => pickTime("start")}>
            <Text style={!form.start && styles.placeholder}>{form.start || "Select"}</Text>
          </Pressable>
          {errors.start && <Text style={styles.error}>{errors.start}</Text>}
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>End</Text>
          <Pressable style={[styles.input, errors.end && styles.inputError]} onPress={() => pickTime("end")}>
            <Text style={!form.end && styles.placeholder}>{form.end || "Select"}</Text>
          </Pressable>
          {errors.end && <Text style={styles.error}>{errors.end}</Text>}
          
        </View>
      </View>

      <Text style={styles.label}>Unpaid break (minutes)</Text>
      <TextInput
        style={[styles.input, errors.breakMinutes && styles.inputError]}
        value={form.breakMinutes}
        onChangeText={(t) => setField("breakMinutes", t)}
        keyboardType="number-pad"
        placeholder="0"
      />
      {errors.breakMinutes && <Text style={styles.error}>{errors.breakMinutes}</Text>}
      

      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        value={form.note}
        onChangeText={(t) => setField("note", t)}
        multiline
      />
        <View style={styles.preview}>
  <Text style={styles.previewLabel}>Total hours</Text>
  <Text style={styles.previewValue}>
    {previewMinutes !== null ? formatHours(previewMinutes) : "—"}
  </Text>
</View>
      <Pressable style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, margin: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 8 },
  label: { fontSize: 13, color: "#555", marginTop: 12, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, backgroundColor: "#fafafa" },
  inputError: { borderColor: "#c0392b" },
  noteInput: { minHeight: 64, textAlignVertical: "top" },
  placeholder: { color: "#999" },
  error: { color: "#c0392b", fontSize: 12, marginTop: 4 },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 20 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  preview: {
  flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  backgroundColor: "#eef2ff", borderRadius: 8, padding: 12, marginTop: 16,
},
previewLabel: { color: "#374151" },
previewValue: { fontSize: 18, fontWeight: "700", color: "#1e3a8a" },
link: { color: "#2563eb", marginTop: 4 },
});
