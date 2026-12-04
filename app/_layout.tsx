import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ThemeProvider } from '@/theme/ThemeProvider';
import { useTheme } from '@/hooks/useTheme';
import { ProgressProvider } from '@/context/ProgressProvider';

function RootNavigator() {
  const { colorScheme, theme } = useTheme();

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <RootNavigator />
      </ProgressProvider>
    </ThemeProvider>
  );
}
