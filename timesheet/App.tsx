import { ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import EntryForm from "./src/components/EntryForm";
import EntryList from "./src/components/EntryList";
import { useEntries } from "./src/hooks/useEntries";
 import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";

function Main() {
  const { entries, loaded, addEntry } = useEntries();
  const insets = useSafeAreaInsets();
 


  return (
    <ScrollView
      style={{ backgroundColor: "#f3f4f6" }}
      contentContainerStyle={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
    <EntryForm entries={entries} onSubmit={addEntry} />

      {loaded ? <EntryList entries={entries} /> : <ActivityIndicator style={{ margin: 24 }} />}
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
    
  );
}