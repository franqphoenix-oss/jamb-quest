import { useEffect, useState } from "react";
import { Alert, Pressable, Switch, Text, View } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import {
  DEFAULT_REMINDER_SETTINGS,
  disableDailyReminder,
  enableDailyReminder,
  getReminderSettings,
  saveReminderSettings,
} from "./notificationService";
import type { ReminderSettings } from "./notification.types";

import { styles } from "./ReminderSettingsCard.styles";

function formatHour(hour: number): string {
  return String(hour % 12 || 12).padStart(2, "0");
}

function formatMinute(minute: number): string {
  return String(minute).padStart(2, "0");
}

export function ReminderSettingsCard() {
  const { theme } = useTheme();

  const [settings, setSettings] = useState<ReminderSettings>(
    DEFAULT_REMINDER_SETTINGS,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        const saved = await getReminderSettings();

        if (isMounted) {
          setSettings(saved);
        }
      } catch (error) {
        console.error("Unable to load reminder settings:", error);

        if (isMounted) {
          Alert.alert(
            "Reminder settings unavailable",
            "Your saved reminder preferences could not be loaded.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggle = async (enabled: boolean) => {
    if (isSaving || isLoading) return;

    setIsSaving(true);

    try {
      if (enabled) {
        await enableDailyReminder(settings.hour, settings.minute);
      } else {
        await disableDailyReminder();
      }

      setSettings((current) => ({
        ...current,
        enabled,
      }));
    } catch (error) {
      Alert.alert(
        enabled ? "Unable to enable reminders" : "Unable to disable reminders",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTimeChange = async (
    unit: "hour" | "minute",
    direction: -1 | 1,
  ) => {
    if (isSaving || isLoading) return;

    const next: ReminderSettings = {
      ...settings,
      hour:
        unit === "hour" ? (settings.hour + direction + 24) % 24 : settings.hour,
      minute:
        unit === "minute"
          ? (settings.minute + direction * 5 + 60) % 60
          : settings.minute,
    };

    setIsSaving(true);

    try {
      if (next.enabled) {
        await enableDailyReminder(next.hour, next.minute);
      } else {
        await saveReminderSettings(next);
      }

      setSettings(next);
    } catch (error) {
      Alert.alert(
        "Unable to update reminder time",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const disabled = isLoading || isSaving;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔔</Text>
        </View>

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Study Reminders
          </Text>
          <Text
            style={[styles.description, { color: theme.colors.textSecondary }]}
          >
            Get a daily reminder to study.
          </Text>
        </View>

        <Switch
          value={settings.enabled}
          onValueChange={(value) => void handleToggle(value)}
          disabled={disabled}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primary,
          }}
          thumbColor="#FFFFFF"
          accessibilityLabel="Enable study reminders"
        />
      </View>

      <View
        style={[styles.divider, { backgroundColor: theme.colors.border }]}
      />

      <Text style={[styles.timeLabel, { color: theme.colors.text }]}>
        Reminder time
      </Text>

      <View style={styles.timeControls}>
        <View style={styles.timeUnit}>
          <Text
            style={[styles.unitLabel, { color: theme.colors.textSecondary }]}
          >
            Hour
          </Text>

          <View style={styles.adjustment}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease reminder hour"
              disabled={disabled}
              onPress={() => void handleTimeChange("hour", -1)}
              style={[
                styles.adjustButton,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>−</Text>
            </Pressable>

            <Text style={[styles.timeValue, { color: theme.colors.text }]}>
              {formatHour(settings.hour)}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase reminder hour"
              disabled={disabled}
              onPress={() => void handleTimeChange("hour", 1)}
              style={[
                styles.adjustButton,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>+</Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.separator, { color: theme.colors.text }]}>:</Text>

        <View style={styles.timeUnit}>
          <Text
            style={[styles.unitLabel, { color: theme.colors.textSecondary }]}
          >
            Minute
          </Text>

          <View style={styles.adjustment}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease reminder minute"
              disabled={disabled}
              onPress={() => void handleTimeChange("minute", -1)}
              style={[
                styles.adjustButton,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>−</Text>
            </Pressable>

            <Text style={[styles.timeValue, { color: theme.colors.text }]}>
              {formatMinute(settings.minute)}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase reminder minute"
              disabled={disabled}
              onPress={() => void handleTimeChange("minute", 1)}
              style={[
                styles.adjustButton,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>+</Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.period, { color: theme.colors.textSecondary }]}>
          {settings.hour >= 12 ? "PM" : "AM"}
        </Text>
      </View>

      <Text style={[styles.footer, { color: theme.colors.textSecondary }]}>
        {settings.enabled
          ? "Your daily study reminder is active."
          : "Reminders are currently turned off."}
      </Text>
    </View>
  );
}
