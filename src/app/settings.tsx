import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, Platform, ScrollView, Switch, Text, View } from 'react-native';
import { Section } from '../components/Section';
import { Button, useColors } from '../components/ui';
import { deleteAll, exportData, pickImport, remindersBlocked, remindersOn, runImport, setRemindersOn } from '../features/settings/service';

export default function Settings() {
  const db = useSQLiteContext();
  const c = useColors();
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const running = useRef(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    remindersOn(db).then(setOn, () => setMessage('Could not load settings.'));
  }, [db]);

  // Check again after the switch changes, and on return from phone settings.
  useEffect(() => {
    const check = () => { remindersBlocked(db).then(setBlocked, console.warn); };
    check();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => sub.remove();
  }, [db, on]);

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
  const muted = { color: c.muted };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: 'Settings' }} />
      <Section title="REMINDERS">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
          <Text style={[text, { flex: 1, marginRight: 12 }]}>30 and 7 days before expiry</Text>
          <Switch accessibilityLabel="Reminders" value={on ?? false} disabled={busy || on === null} trackColor={{ true: c.main }}
            onValueChange={(v) => run(async () => { await setRemindersOn(db, v); setOn(v); })} />
        </View>
        {blocked ? (
          <Text accessibilityLiveRegion="polite" style={{ color: c.error }}>
            Notifications are not allowed, so reminders will not arrive. Allow them in phone settings, or turn this switch off and on.
          </Text>
        ) : null}
      </Section>
      <Section title="BACKUP">
        <Button title="Export details" disabled={busy} onPress={() => run(() => exportData(db))} />
        <Button variant="outline" title="Import" disabled={busy} onPress={importFile} />
        <Text style={muted}>Photos are not included in the export.</Text>
      </Section>
      {message ? <Text accessibilityLiveRegion="polite" style={text}>{message}</Text> : null}
      <Section title="DANGER ZONE">
        <Button variant="danger" title="Delete all data" disabled={busy} onPress={confirmDelete} />
      </Section>
      <Section title="PRIVACY">
        <Text style={muted}>Your products and photos are kept in this app. The app sends them nowhere unless you export. {Platform.OS === 'ios'
          ? 'Your iPhone’s iCloud backup may copy app data.'
          : 'They are not in your phone’s cloud backup, so export your details to keep a copy. Photos are not exported.'}</Text>
      </Section>
      <Text style={[muted, { textAlign: 'center' }]}>Version {Constants.expoConfig?.version}</Text>
    </ScrollView>
  );
}
