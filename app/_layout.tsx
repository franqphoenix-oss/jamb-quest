import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { ThemeProvider } from "@/theme/ThemeProvider";
import { useTheme } from "@/hooks/useTheme";
import { ProgressProvider } from "@/context/ProgressProvider";
import { RoadmapNotificationSync } from "@/features/notifications/RoadmapNotificationSync";
import { NotificationListener } from "@/features/notifications/NotificationListener";

function RootNavigator() {
  const { colorScheme, theme } = useTheme();

  return (
    <>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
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
        <RoadmapNotificationSync />
        <NotificationListener />
        <RootNavigator />
      </ProgressProvider>
    </ThemeProvider>
  );
}
