import type { SubjectId } from "@/types/subject";
import type { SubjectProgressStats } from "@/types/progress";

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

export type RoadmapPaceStatus =
  | "not_started"
  | "ahead"
  | "on_track"
  | "behind"
  | "completed"
  | "overdue"
  | "insufficient_data";

export interface RoadmapProgressComparison {
  status: RoadmapPaceStatus;

  expectedWeek: number;
  expectedCompletedWeeks: number;

  averageCompletedWeeks: number;
  actualProgressWeek: number;

  differenceInWeeks: number;

  subjectsIncluded: number;
  subjectsMissing: SubjectId[];
}

export interface RoadmapNotificationSettings {
  enabled: boolean;
  hour: number;
  minute: number;
  lastScheduledKey: string | null;
}
