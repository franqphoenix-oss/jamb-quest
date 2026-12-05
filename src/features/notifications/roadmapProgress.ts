import { subjects, TOTAL_WEEKS } from "@/data/subjects";

import type {
  RoadmapCalendarStatus,
  RoadmapProgressComparison,
} from "./notification.types";

import type { SubjectId } from "@/types/subject";
import type { SubjectProgressStats } from "@/types/progress";

// Allow a half-week difference before changing the pace status.
const PACE_TOLERANCE_WEEKS = 0.5;

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function compareRoadmapProgress(
  calendar: RoadmapCalendarStatus,
  subjectStats: Record<SubjectId, SubjectProgressStats>,
): RoadmapProgressComparison {
  const subjectsMissing = subjects
    .filter((subject) => subjectStats[subject.id].totalLessons <= 0)
    .map((subject) => subject.id);

  const subjectsIncluded = subjects.length - subjectsMissing.length;

  const completedWeeksTotal = subjects.reduce((total, subject) => {
    return total + subjectStats[subject.id].completedWeeks;
  }, 0);

  const averageCompletedWeeks =
    subjectsIncluded > 0
      ? roundToTwoDecimals(completedWeeksTotal / subjectsIncluded)
      : 0;

  const expectedCompletedWeeks = Math.max(0, calendar.expectedWeek - 1);

  const differenceInWeeks = roundToTwoDecimals(
    averageCompletedWeeks - expectedCompletedWeeks,
  );

  const actualProgressWeek = clamp(averageCompletedWeeks + 1, 1, TOTAL_WEEKS);

  let status: RoadmapProgressComparison["status"];

  if (calendar.isBeforeStart) {
    status = "not_started";
  } else if (subjectsMissing.length > 0) {
    status = "insufficient_data";
  } else if (calendar.isAfterDeadline) {
    status = averageCompletedWeeks >= TOTAL_WEEKS ? "completed" : "overdue";
  } else if (differenceInWeeks > PACE_TOLERANCE_WEEKS) {
    status = "ahead";
  } else if (differenceInWeeks < -PACE_TOLERANCE_WEEKS) {
    status = "behind";
  } else {
    status = "on_track";
  }

  return {
    status,

    expectedWeek: calendar.expectedWeek,
    expectedCompletedWeeks,

    averageCompletedWeeks,
    actualProgressWeek,

    differenceInWeeks,

    subjectsIncluded,
    subjectsMissing,
  };
}
