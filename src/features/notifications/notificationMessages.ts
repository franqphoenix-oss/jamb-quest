import type {
  RoadmapCalendarStatus,
  RoadmapProgressComparison,
} from "./notification.types";

export type NotificationCategory = "roadmap" | "achievement";

export interface GeneratedNotificationMessage {
  title: string;
  body: string;
  category: NotificationCategory;
  dedupeKey: string;
}

/**
 * Creates a stable key for the current roadmap state.
 * The scheduler uses this to avoid scheduling the same update repeatedly.
 */
function createDedupeKey(
  calendar: RoadmapCalendarStatus,
  comparison: RoadmapProgressComparison,
): string {
  const completedWeeks = Math.round(comparison.averageCompletedWeeks);

  return [
    "roadmap",
    calendar.today,
    comparison.status,
    comparison.expectedWeek,
    completedWeeks,
  ].join(":");
}

/**
 * Generates a notification from the user's current roadmap position.
 *
 * Returns null when progress data is incomplete. This prevents the app
 * from sending misleading progress comparisons.
 */
export function generateRoadmapNotification(
  calendar: RoadmapCalendarStatus,
  comparison: RoadmapProgressComparison,
): GeneratedNotificationMessage | null {
  if (comparison.status === "insufficient_data") {
    return null;
  }

  let title: string;
  let body: string;
  let category: NotificationCategory = "roadmap";

  const completedWeeks = Math.max(
    0,
    Math.round(comparison.averageCompletedWeeks),
  );

  switch (comparison.status) {
    case "not_started": {
      title = "Your journey is coming up! 📚";

      body =
        calendar.daysUntilStart === 0
          ? "Your JAMB study roadmap starts today. Take the first step when you're ready."
          : `Your JAMB study roadmap starts in ${calendar.daysUntilStart} ${
              calendar.daysUntilStart === 1 ? "day" : "days"
            }. Get ready to begin!`;

      break;
    }

    case "ahead": {
      const weeksAhead = Math.max(1, Math.round(comparison.differenceInWeeks));

      title = "You're ahead of schedule! 🚀";
      body = `You've completed about ${completedWeeks} ${
        completedWeeks === 1 ? "week" : "weeks"
      } of study, putting you roughly ${weeksAhead} ${
        weeksAhead === 1 ? "week" : "weeks"
      } ahead of the roadmap. Keep building on that progress!`;

      break;
    }

    case "on_track": {
      title = "You're on track! 🎯";
      body = `You've completed about ${completedWeeks} ${
        completedWeeks === 1 ? "week" : "weeks"
      }. You're keeping pace with your JAMB roadmap. Stay consistent!`;

      break;
    }

    case "behind": {
      const weeksBehind = Math.max(
        1,
        Math.round(Math.abs(comparison.differenceInWeeks)),
      );

      title = "A little progress goes a long way 📖";
      body = `The roadmap is around Week ${calendar.expectedWeek}, and you're roughly ${weeksBehind} ${
        weeksBehind === 1 ? "week" : "weeks"
      } behind its pace. Focus on your next lesson. You can keep moving forward.`;

      break;
    }

    case "completed": {
      title = "Roadmap completed! 🏆";
      body =
        "You've completed your 16-week JAMB study roadmap. Take a moment to recognise the work you've put in!";
      category = "achievement";

      break;
    }

    case "overdue": {
      const remainingWeeks = Math.max(0, calendar.totalWeeks - completedWeeks);

      title = "Keep moving towards your goal 💪";
      body =
        remainingWeeks === 0
          ? "Your roadmap target date has passed. Review your progress and keep preparing for JAMB."
          : `Your roadmap target date has passed, with about ${remainingWeeks} ${
              remainingWeeks === 1 ? "week" : "weeks"
            } of study progress still to complete. Keep going one lesson at a time.`;

      break;
    }

    default: {
      return null;
    }
  }

  return {
    title,
    body,
    category,
    dedupeKey: createDedupeKey(calendar, comparison),
  };
}
