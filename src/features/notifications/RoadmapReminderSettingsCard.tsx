import { useEffect, useState } from "react";
import { Alert, Switch, Text, View } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { useProgress } from "@/hooks/useProgress";
import { subjects } from "@/data/subjects";

import type { SubjectId } from "@/types/subject";
import type { SubjectProgressStats } from "@/types/progress";

import { getRoadmapCalendarStatus } from "./roadmapCalendar";
import { compareRoadmapProgress } from "./roadmapProgress";
import { generateRoadmapNotification } from "./notificationMessages";

import {
  disableRoadmapNotifications,
  enableRoadmapNotifications,
  getRoadmapNotificationSettings,
} from "./notificationService";

import type { RoadmapNotificationSettings } from "./notification.types";

export function RoadmapReminderSettingsCard() {
  const { theme } = useTheme();
  const { getSubjectStats } = useProgress();

  const [settings, setSettings] = useState<RoadmapNotificationSettings | null>(
    null,
  );

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    getRoadmapNotificationSettings()
      .then((saved) => {
        if (mounted) setSettings(saved);
      })
      .catch((error) => {
        console.error("Unable to load roadmap settings:", error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleToggle = async (enabled: boolean) => {
    if (!settings || isSaving) return;

    setIsSaving(true);

    try {
      if (enabled) {
        const stats = Object.fromEntries(
          subjects.map((subject) => [subject.id, getSubjectStats(subject.id)]),
        ) as Record<SubjectId, SubjectProgressStats>;

        const calendar = getRoadmapCalendarStatus();
        const comparison = compareRoadmapProgress(calendar, stats);
        const message = generateRoadmapNotification(calendar, comparison);

        if (!message) {
          Alert.alert(
            "Not enough progress data",
            "Complete or import the subject study content before enabling roadmap updates.",
          );
          return;
        }

        await enableRoadmapNotifications(
          message,
          settings.hour,
          settings.minute,
        );

        setSettings((current) =>
          current ? { ...current, enabled: true } : current,
        );
      } else {
        await disableRoadmapNotifications();

        setSettings((current) =>
          current ? { ...current, enabled: false } : current,
        );
      }
    } catch (error) {
      Alert.alert(
        "Unable to update roadmap notifications",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <View
      style={{
        borderRadius: 17,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
        padding: 16,
        marginBottom: 22,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 14,
            fontWeight: "800",
          }}
        >
          Roadmap Updates
        </Text>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 11,
            lineHeight: 17,
            marginTop: 5,
          }}
        >
          Receive updates about your study pace, progress and achievements.
        </Text>
      </View>

      <Switch
        value={settings.enabled}
        onValueChange={(value) => void handleToggle(value)}
        disabled={isSaving}
        trackColor={{
          false: theme.colors.border,
          true: theme.colors.primary,
        }}
        thumbColor="#FFFFFF"
        accessibilityLabel="Enable roadmap notifications"
      />
    </View>
  );
}
