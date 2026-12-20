import { View, Text, StyleSheet } from "react-native";
import { Entry } from "../lib/types";
import { formatHours } from "../lib/time";
import { groupByWeek, formatDay, formatShort, todayString } from "../lib/weeks";
import { weekStart } from "../lib/time";

type Props = { entries: Entry[] };

export default function EntryList({ entries }: Props) {
  const groups = groupByWeek(entries);
  const thisWeek = weekStart(todayString());
  const thisWeekMinutes = groups.find((g) => g.weekStart === thisWeek)?.totalMinutes ?? 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>This week</Text>
        <Text style={styles.summaryValue}>{formatHours(thisWeekMinutes)}</Text>
      </View>

      {groups.length === 0 && (
        <Text style={styles.empty}>No timesheets yet. Submit your first one above.</Text>
      )}

      {groups.map((g) => (
        <View key={g.weekStart} style={styles.group}>
          <View style={styles.groupHeader}>
            <Text style={styles.groupTitle}>
              {formatShort(g.weekStart)} – {formatShort(g.weekEnd)}
            </Text>
            <Text style={styles.groupTotal}>Week total: {formatHours(g.totalMinutes)}</Text>
          </View>

          {g.entries.map((e) => (
            <View key={e.id} style={styles.row}>
              <View style={styles.rowMain}>
                <Text style={styles.day}>{formatDay(e.date)}</Text>
                <Text style={styles.detail}>
                  {e.start}–{e.end}
                  {e.breakMinutes > 0 ? `  ·  ${e.breakMinutes}m break` : ""}
                </Text>
                {e.note ? <Text style={styles.note}>{e.note}</Text> : null}
              </View>
              <View style={styles.rowSide}>
                <Text style={styles.hours}>{formatHours(e.minutes)}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{e.status}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16, marginBottom: 32 },
  summary: {
    backgroundColor: "#2563eb", borderRadius: 12, padding: 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  summaryLabel: { color: "#dbeafe", fontSize: 14 },
  summaryValue: { color: "#fff", fontSize: 24, fontWeight: "700" },
  empty: { textAlign: "center", color: "#777", marginTop: 24 },
  group: { backgroundColor: "#fff", borderRadius: 12, marginTop: 16, overflow: "hidden" },
  groupHeader: {
    flexDirection: "row", justifyContent: "space-between",
    padding: 12, backgroundColor: "#eef2ff",
  },
  groupTitle: { fontWeight: "600" },
  groupTotal: { color: "#374151" },
  row: {
    flexDirection: "row", justifyContent: "space-between",
    padding: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#ddd",
  },
  rowMain: { flex: 1, paddingRight: 8 },
  rowSide: { alignItems: "flex-end" },
  day: { fontWeight: "600" },
  detail: { color: "#555", marginTop: 2, fontSize: 13 },
  note: { color: "#777", marginTop: 4, fontSize: 13, fontStyle: "italic" },
  hours: { fontSize: 16, fontWeight: "600" },
  badge: { backgroundColor: "#dcfce7", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  badgeText: { color: "#166534", fontSize: 12, fontWeight: "600" },
});