import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { ReminderSettings } from "./notification.types";

const STORAGE_KEY = "@jamb-quest/reminder-settings";
const REMINDER_KIND = "daily-study-reminder";
const CHANNEL_ID = "study-reminders";

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  hour: 19,
  minute: 0,
};

export async function configureNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Study Reminders",
    description: "Scheduled reminders for your JAMB study sessions.",
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#2563EB",
  });
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return DEFAULT_REMINDER_SETTINGS;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "enabled" in parsed &&
      "hour" in parsed &&
      "minute" in parsed &&
      typeof parsed.enabled === "boolean" &&
      typeof parsed.hour === "number" &&
      typeof parsed.minute === "number" &&
      Number.isInteger(parsed.hour) &&
      Number.isInteger(parsed.minute) &&
      parsed.hour >= 0 &&
      parsed.hour <= 23 &&
      parsed.minute >= 0 &&
      parsed.minute <= 59
    ) {
      return parsed as ReminderSettings;
    }
  } catch {
    // Invalid stored settings fall back to defaults.
  }

  return DEFAULT_REMINDER_SETTINGS;
}

export async function saveReminderSettings(
  settings: ReminderSettings,
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export async function getNotificationPermission() {
  const permission = await Notifications.getPermissionsAsync();
  return permission.status;
}

export async function requestNotificationPermission(): Promise<boolean> {
  await configureNotificationChannel();

  const current = await Notifications.getPermissionsAsync();

  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();

  return requested.granted;
}

async function cancelExistingStudyReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  const reminders = scheduled.filter(
    (notification) => notification.content.data?.kind === REMINDER_KIND,
  );

  await Promise.all(
    reminders.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier),
    ),
  );
}

export async function enableDailyReminder(
  hour: number,
  minute: number,
): Promise<void> {
  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23 ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error("Invalid reminder time.");
  }

  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    throw new Error(
      "Notification permission was not granted. Enable notifications in your device settings.",
    );
  }

  await cancelExistingStudyReminders();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time to study! 📚",
      body: "Another day, another opportunity to learn. Let's hit the books!",
      sound: true,
      data: {
        kind: REMINDER_KIND,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
    },
  });

  await saveReminderSettings({
    enabled: true,
    hour,
    minute,
  });
}

export async function disableDailyReminder(): Promise<void> {
  await cancelExistingStudyReminders();

  await saveReminderSettings({
    ...(await getReminderSettings()),
    enabled: false,
  });
}
