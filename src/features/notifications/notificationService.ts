import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type {
  ReminderSettings,
  RoadmapNotificationSettings,
} from "./notification.types";

import type { GeneratedNotificationMessage } from "./notificationMessages";

const STORAGE_KEY = "@jamb-quest/reminder-settings";
const REMINDER_KIND = "daily-study-reminder";
const CHANNEL_ID = "study-reminders";

const ROADMAP_STORAGE_KEY = "@jamb-quest/roadmap-notification-settings";
const ROADMAP_NOTIFICATION_KIND = "roadmap-progress-update";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const DEFAULT_ROADMAP_NOTIFICATION_SETTINGS: RoadmapNotificationSettings =
  {
    enabled: false,
    hour: 19,
    minute: 30,
    lastScheduledKey: null,
  };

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

export async function getRoadmapNotificationSettings(): Promise<RoadmapNotificationSettings> {
  const stored = await AsyncStorage.getItem(ROADMAP_STORAGE_KEY);

  if (!stored) {
    return DEFAULT_ROADMAP_NOTIFICATION_SETTINGS;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "enabled" in parsed &&
      "hour" in parsed &&
      "minute" in parsed &&
      "lastScheduledKey" in parsed &&
      typeof parsed.enabled === "boolean" &&
      typeof parsed.hour === "number" &&
      Number.isInteger(parsed.hour) &&
      parsed.hour >= 0 &&
      parsed.hour <= 23 &&
      typeof parsed.minute === "number" &&
      Number.isInteger(parsed.minute) &&
      parsed.minute >= 0 &&
      parsed.minute <= 59 &&
      (typeof parsed.lastScheduledKey === "string" ||
        parsed.lastScheduledKey === null)
    ) {
      return parsed as RoadmapNotificationSettings;
    }
  } catch {
    // Invalid settings fall back to defaults.
  }

  return DEFAULT_ROADMAP_NOTIFICATION_SETTINGS;
}

async function saveRoadmapNotificationSettings(
  settings: RoadmapNotificationSettings,
): Promise<void> {
  await AsyncStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(settings));
}

export async function saveRoadmapNotificationTime(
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
    throw new Error("Invalid roadmap notification time.");
  }

  const settings = await getRoadmapNotificationSettings();

  await saveRoadmapNotificationSettings({
    ...settings,
    hour,
    minute,
  });
}

async function cancelExistingRoadmapNotifications(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  const roadmapNotifications = scheduled.filter(
    (notification) =>
      notification.content.data?.kind === ROADMAP_NOTIFICATION_KIND,
  );

  await Promise.all(
    roadmapNotifications.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier),
    ),
  );
}

/**
 * Schedules one recurring daily roadmap update.
 * Existing roadmap notifications are replaced, never duplicated.
 */
export async function scheduleRoadmapNotification(
  message: GeneratedNotificationMessage,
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
    throw new Error("Invalid roadmap notification time.");
  }

  const settings = await getRoadmapNotificationSettings();

  if (!settings.enabled) {
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  const existing = scheduled.filter(
    (notification) =>
      notification.content.data?.kind === ROADMAP_NOTIFICATION_KIND,
  );

  const alreadyScheduled = existing.some(
    (notification) =>
      notification.content.data?.dedupeKey === message.dedupeKey,
  );

  if (
    alreadyScheduled &&
    settings.lastScheduledKey === message.dedupeKey &&
    settings.hour === hour &&
    settings.minute === minute
  ) {
    return;
  }

  await cancelExistingRoadmapNotifications();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: message.title,
      body: message.body,
      sound: true,
      data: {
        kind: ROADMAP_NOTIFICATION_KIND,
        category: message.category,
        dedupeKey: message.dedupeKey,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
    },
  });

  await saveRoadmapNotificationSettings({
    enabled: true,
    hour,
    minute,
    lastScheduledKey: message.dedupeKey,
  });
}

/**
 * Enables roadmap notifications and schedules the current message.
 */
export async function enableRoadmapNotifications(
  message: GeneratedNotificationMessage,
  hour: number,
  minute: number,
): Promise<void> {
  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    throw new Error(
      "Notification permission was not granted. Enable notifications in your device settings.",
    );
  }

  await saveRoadmapNotificationSettings({
    enabled: true,
    hour,
    minute,
    lastScheduledKey: null,
  });

  await scheduleRoadmapNotification(message, hour, minute);
}

/**
 * Refreshes the scheduled roadmap message without requesting
 * notification permission again.
 */
export async function refreshRoadmapNotification(
  message: GeneratedNotificationMessage | null,
): Promise<void> {
  const settings = await getRoadmapNotificationSettings();

  if (!settings.enabled) {
    return;
  }

  if (!message) {
    await cancelExistingRoadmapNotifications();

    await saveRoadmapNotificationSettings({
      ...settings,
      lastScheduledKey: null,
    });

    return;
  }

  const permission = await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    return;
  }

  await scheduleRoadmapNotification(message, settings.hour, settings.minute);
}

/**
 * Disables roadmap notifications and removes their scheduled instance.
 */
export async function disableRoadmapNotifications(): Promise<void> {
  await cancelExistingRoadmapNotifications();

  const settings = await getRoadmapNotificationSettings();

  await saveRoadmapNotificationSettings({
    ...settings,
    enabled: false,
    lastScheduledKey: null,
  });
}
