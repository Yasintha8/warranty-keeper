import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';
import { initDatabase } from '../features/products/service';

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';
  return (
    <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName="warranty.db" onInit={initDatabase}>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Warranty Keeper' }} />
        </Stack>
      </SQLiteProvider>
    </ThemeProvider>
  );
}
