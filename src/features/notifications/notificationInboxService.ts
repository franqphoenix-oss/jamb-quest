import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { DeviceEventEmitter } from "react-native";

import type {
  NotificationInboxItem,
  UpcomingNotification,
} from "./notificationInbox.types";

const INBOX_STORAGE_KEY = "@jamb-quest/notification-inbox";
const MAX_INBOX_ITEMS = 50;

export const NOTIFICATION_INBOX_UPDATED_EVENT =
  "jamb-quest:notification-inbox-updated";

function getCategory(
  kind: string,
  category?: unknown,
): NotificationInboxItem["category"] {
  if (kind === "daily-study-reminder") {
    return "reminder";
  }

  if (category === "achievement") {
    return "achievement";
  }

  return "roadmap";
}

export async function getNotificationInbox(): Promise<NotificationInboxItem[]> {
  const stored = await AsyncStorage.getItem(INBOX_STORAGE_KEY);

  if (!stored) return [];

  try {
    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed as NotificationInboxItem[];
  } catch {
    return [];
  }
}

export async function getUnreadNotificationCount(): Promise<number> {
  const items = await getNotificationInbox();

  return items.filter((item) => !item.isRead).length;
}

async function saveInbox(items: NotificationInboxItem[]): Promise<void> {
  await AsyncStorage.setItem(
    INBOX_STORAGE_KEY,
    JSON.stringify(items.slice(0, MAX_INBOX_ITEMS)),
  );

  DeviceEventEmitter.emit(NOTIFICATION_INBOX_UPDATED_EVENT);
}

export async function recordNotification(
  notification: Notifications.Notification,
): Promise<void> {
  const request = notification.request;
  const data = request.content.data ?? {};

  const kind = typeof data.kind === "string" ? data.kind : "unknown";

  const existing = await getNotificationInbox();

  // Do not record the same notification twice.
  if (existing.some((item) => item.id === request.identifier)) {
    return;
  }

  const item: NotificationInboxItem = {
    id: request.identifier,
    title: request.content.title ?? "JAMB Quest",
    body: request.content.body ?? "",
    category: getCategory(kind, data.category),
    receivedAt: new Date().toISOString(),
    isRead: false,
    notificationKind: kind,
  };

  await saveInbox([item, ...existing]);
}

export async function markNotificationAsRead(id: string): Promise<void> {
  const items = await getNotificationInbox();

  await saveInbox(
    items.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
  );
}

export async function markAllNotificationsAsRead(): Promise<void> {
  const items = await getNotificationInbox();

  await saveInbox(items.map((item) => ({ ...item, isRead: true })));
}

export async function clearNotificationInbox(): Promise<void> {
  await AsyncStorage.removeItem(INBOX_STORAGE_KEY);

  DeviceEventEmitter.emit(NOTIFICATION_INBOX_UPDATED_EVENT);
}

export async function getUpcomingNotifications(): Promise<
  UpcomingNotification[]
> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  return scheduled
    .map((notification) => {
      const data = notification.content.data ?? {};
      const kind = typeof data.kind === "string" ? data.kind : "";

      if (
        kind !== "daily-study-reminder" &&
        kind !== "roadmap-progress-update"
      ) {
        return null;
      }

      const trigger = notification.trigger;

      if (!trigger || !("hour" in trigger) || !("minute" in trigger)) {
        return null;
      }

      const hour = trigger.hour;
      const minute = trigger.minute;

      if (typeof hour !== "number" || typeof minute !== "number") {
        return null;
      }

      return {
        id: notification.identifier,
        title: notification.content.title ?? "JAMB Quest",
        body: notification.content.body ?? "",
        hour,
        minute,
        recurring: true,
        category:
          kind === "daily-study-reminder"
            ? "reminder"
            : data.category === "achievement"
              ? "achievement"
              : "roadmap",
      } satisfies UpcomingNotification;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
}
