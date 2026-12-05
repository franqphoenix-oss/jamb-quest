import type { RoadmapCalendarStatus } from "./notification.types";

export const ROADMAP_START_DATE = "2026-11-12";
export const ROADMAP_DEADLINE = "2027-03-01";

export const ROADMAP_TOTAL_WEEKS = 16;

/**
 * Converts a local calendar date into a UTC-based day number.
 * This avoids daylight-saving and timezone-hour differences
 * affecting whole-day calculations.
 */
function toDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

/**
 * Converts YYYY-MM-DD into a local Date.
 * Using the numeric constructor avoids UTC parsing shifts.
 */
function parseRoadmapDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

/**
 * Returns a YYYY-MM-DD string using local calendar fields.
 */
function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Calculates the expected roadmap week and countdown.
 *
 * Before the roadmap starts, expectedWeek is 0.
 * During the roadmap, expectedWeek ranges from 1 to 16.
 * After the deadline, expectedWeek remains 16.
 */
export function getRoadmapCalendarStatus(
  referenceDate: Date = new Date(),
): RoadmapCalendarStatus {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  const startDate = parseRoadmapDate(ROADMAP_START_DATE);
  const deadline = parseRoadmapDate(ROADMAP_DEADLINE);

  const todayNumber = toDayNumber(today);
  const startNumber = toDayNumber(startDate);
  const deadlineNumber = toDayNumber(deadline);

  const isBeforeStart = todayNumber < startNumber;
  const isAfterDeadline = todayNumber > deadlineNumber;

  const elapsedDays = Math.max(0, todayNumber - startNumber);

  const daysUntilStart = isBeforeStart ? startNumber - todayNumber : 0;

  const daysRemaining = isAfterDeadline
    ? 0
    : Math.max(0, deadlineNumber - todayNumber);

  let expectedWeek = 0;

  if (!isBeforeStart) {
    expectedWeek = Math.min(
      ROADMAP_TOTAL_WEEKS,
      Math.floor(elapsedDays / 7) + 1,
    );
  }

  return {
    today: formatLocalDate(today),
    startDate: ROADMAP_START_DATE,
    deadline: ROADMAP_DEADLINE,

    isBeforeStart,
    isAfterDeadline,

    expectedWeek,
    totalWeeks: ROADMAP_TOTAL_WEEKS,

    elapsedDays,
    daysRemaining,
    daysUntilStart,
  };
}
