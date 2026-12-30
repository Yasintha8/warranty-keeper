import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';
import { Button, useColors } from '../components/ui';
import { deleteAll, exportData, pickImport, remindersOn, runImport, setRemindersOn } from '../features/settings/service';

export default function Settings() {
  const db = useSQLiteContext();
  const c = useColors();
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const running = useRef(false);

  useEffect(() => {
    remindersOn(db).then(setOn, () => setMessage('Could not load settings.'));
  }, [db]);

  async function run(task: () => Promise<unknown>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setMessage('');
    try { await task(); } catch (e) { setMessage(e instanceof Error ? e.message : 'Something went wrong.'); }
    running.current = false;
    setBusy(false);
  }

  const importFile = () => run(async () => {
    const products = await pickImport(db);
    if (!products) return;
    if (!products.length) return setMessage('Nothing new to import.');
    Alert.alert('Import', `Products to add: ${products.length}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Add', onPress: () => run(async () => { await runImport(db, products); setMessage('Import finished.'); }) },
    ]);
  });

  const confirmDelete = () => Alert.alert('Delete all data?', 'All products, photos and reminders will be removed. This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete all', style: 'destructive', onPress: () => run(async () => { await deleteAll(db); setOn(true); setMessage('All data deleted.'); }) },
  ]);

  const text = { color: c.text };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: 'Settings' }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
        <Text style={text}>Reminders</Text>
        <Switch accessibilityLabel="Reminders" value={on ?? false} disabled={busy || on === null}
          onValueChange={(v) => run(async () => { await setRemindersOn(db, v); setOn(v); })} />
      </View>
      <Button title="Export details" disabled={busy} onPress={() => run(() => exportData(db))} />
      <Text style={text}>Photos are not included in the export.</Text>
      <Button title="Import" disabled={busy} onPress={importFile} />
      <Button title="Delete all data" disabled={busy} onPress={confirmDelete} />
      {message ? <Text accessibilityLiveRegion="polite" style={text}>{message}</Text> : null}
      <Text style={text}>Privacy: your products and photos are kept in this app. The app sends them nowhere unless you export. Your phone’s own backup settings may copy app data.</Text>
      <Text style={text}>Version {Constants.expoConfig?.version}</Text>
    </ScrollView>
  );
}
