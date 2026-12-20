import { ScrollView, Text } from "react-native";
import EntryForm from "./src/components/EntryForm";
import { useEntries } from "./src/hooks/useEntries";

export default function App() {
  const { entries, addEntry } = useEntries();
  return (
    <ScrollView
      style={{ paddingTop: 48, backgroundColor: "#f3f4f6" }}
      keyboardShouldPersistTaps="handled"
    >
      <EntryForm onSubmit={addEntry} />
      <Text style={{ textAlign: "center" }}>{entries.length} entries</Text>
    </ScrollView>
  );
}