import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/useTheme";
import type { ThemeMode } from "@/types/theme";
import { ReminderSettingsCard } from "@/features/notifications/ReminderSettingsCard";

import { styles } from "./SettingsScreen.styles";
import { RoadmapReminderSettingsCard } from "../notifications/RoadmapReminderSettingsCard";

const themeOptions: {
  value: ThemeMode;
  label: string;
  icon: string;
}[] = [
  { value: "light", label: "Light", icon: "☀️" },
  { value: "dark", label: "Dark", icon: "🌙" },
  { value: "system", label: "System", icon: "⚙️" },
];

export default function SettingsScreen() {
  const { theme, mode, setMode } = useTheme();

  const [savingTheme, setSavingTheme] = useState(false);

  const handleThemeChange = async (nextMode: ThemeMode) => {
    if (nextMode === mode || savingTheme) return;

    setSavingTheme(true);

    try {
      await setMode(nextMode);
    } catch {
      Alert.alert(
        "Theme preference not saved",
        "Your theme changed, but the preference could not be saved. Please try again.",
      );
    } finally {
      setSavingTheme(false);
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.heading, { color: theme.colors.text }]}>
          Settings
        </Text>

        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Customize your JAMB Quest experience.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Appearance
        </Text>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
            App theme
          </Text>

          <Text
            style={[
              styles.themeDescription,
              { color: theme.colors.textSecondary },
            ]}
          >
            Choose how JAMB Quest looks on your device.
          </Text>

          <View style={styles.themeOptions}>
            {themeOptions.map((option) => {
              const selected = mode === option.value;

              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked: selected,
                    disabled: savingTheme,
                  }}
                  disabled={savingTheme}
                  onPress={() => void handleThemeChange(option.value)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: selected
                        ? theme.colors.primarySoft
                        : theme.colors.surface,
                      borderColor: selected
                        ? theme.colors.primary
                        : theme.colors.border,
                      opacity: savingTheme ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={styles.themeIcon}>{option.icon}</Text>

                  <Text
                    style={[
                      styles.themeLabel,
                      {
                        color: selected
                          ? theme.colors.primaryStrong
                          : theme.colors.textSecondary,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ReminderSettingsCard />
        <RoadmapReminderSettingsCard />

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Study Management
        </Text>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/study-packs")}
            style={styles.settingRow}
          >
            <View
              style={[
                styles.settingIcon,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <Text style={styles.settingIconText}>📦</Text>
            </View>

            <View style={styles.settingText}>
              <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                Study Packs
              </Text>

              <Text
                style={[
                  styles.settingDescription,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Import and manage your learning content.
              </Text>
            </View>

            <Text style={[styles.arrow, { color: theme.colors.textSecondary }]}>
              ›
            </Text>
          </Pressable>
        </View>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 11,
            textAlign: "center",
            marginTop: 5,
          }}
        >
          JAMB Quest · Your 280+ journey
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
