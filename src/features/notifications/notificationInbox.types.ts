import type { NotificationCategory } from "./notificationMessages";

export interface NotificationInboxItem {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory | "reminder";
  receivedAt: string;
  isRead: boolean;
  notificationKind: string;
}

export interface UpcomingNotification {
  id: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  recurring: boolean;
  category: NotificationCategory | "reminder";
}
