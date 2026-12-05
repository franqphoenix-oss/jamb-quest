export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

export type NotificationPermissionStatus =
  | "granted"
  | "denied"
  | "undetermined";

export interface RoadmapCalendarStatus {
  today: string;
  startDate: string;
  deadline: string;

  isBeforeStart: boolean;
  isAfterDeadline: boolean;

  expectedWeek: number;
  totalWeeks: number;

  elapsedDays: number;
  daysRemaining: number;
  daysUntilStart: number;
}
