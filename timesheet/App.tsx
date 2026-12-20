import { Text, Button, View } from "react-native";
import { useEntries } from "./src/hooks/useEntries";

export default function App() {
  const { entries, addEntry } = useEntries();
  return (
    <View style={{ marginTop: 80, padding: 20 }}>
      <Button title="Add test entry" onPress={() =>
        addEntry({ date: "2026-12-21", start: "09:00", end: "17:00", breakMinutes: "30", note: "" })} />
      <Text>{entries.length} entries</Text>
    </View>
  );
}