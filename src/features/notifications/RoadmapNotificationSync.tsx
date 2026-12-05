import { useEffect } from "react";
import { AppState } from "react-native";

import { subjects } from "@/data/subjects";
import { useProgress } from "@/hooks/useProgress";
import type { SubjectId } from "@/types/subject";
import type { SubjectProgressStats } from "@/types/progress";

import { getRoadmapCalendarStatus } from "./roadmapCalendar";
import { compareRoadmapProgress } from "./roadmapProgress";
import { generateRoadmapNotification } from "./notificationMessages";
import {
  configureNotificationChannel,
  refreshRoadmapNotification,
} from "./notificationService";

export function RoadmapNotificationSync() {
  const { isReady, getSubjectStats, refresh } = useProgress();

  // Recalculate after initial loading and whenever progress changes.
  useEffect(() => {
    if (!isReady) {
      return;
    }

    async function syncNotifications() {
      try {
        await configureNotificationChannel();

        const subjectStats = Object.fromEntries(
          subjects.map((subject) => [subject.id, getSubjectStats(subject.id)]),
        ) as Record<SubjectId, SubjectProgressStats>;

        const calendar = getRoadmapCalendarStatus();

        const comparison = compareRoadmapProgress(calendar, subjectStats);

        const message = generateRoadmapNotification(calendar, comparison);

        await refreshRoadmapNotification(message);
      } catch (error) {
        console.error("Unable to synchronise roadmap notifications:", error);
      }
    }

    void syncNotifications();
  }, [isReady, getSubjectStats]);

  // Reload progress when the app returns to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void refresh().catch((error) => {
          console.error("Unable to refresh progress on app foreground:", error);
        });
      }
    });

    return () => subscription.remove();
  }, [refresh]);

  return null;
}
