import { useEffect, useState } from "react";
import { Alert, Pressable, Switch, Text, View } from "react-native";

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
  saveRoadmapNotificationTime,
} from "./notificationService";

import type { RoadmapNotificationSettings } from "./notification.types";

function formatHour(hour: number): string {
  return String(hour % 12 || 12).padStart(2, "0");
}

function formatMinute(minute: number): string {
  return String(minute).padStart(2, "0");
}

export function RoadmapReminderSettingsCard() {
  const { theme } = useTheme();
  const { getSubjectStats, isReady } = useProgress();

  const [settings, setSettings] = useState<RoadmapNotificationSettings | null>(
    null,
  );

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    getRoadmapNotificationSettings()
      .then((saved) => {
        if (mounted) {
          setSettings(saved);
        }
      })
      .catch((error) => {
        console.error("Unable to load roadmap settings:", error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const getCurrentMessage = () => {
    const stats = Object.fromEntries(
      subjects.map((subject) => [subject.id, getSubjectStats(subject.id)]),
    ) as Record<SubjectId, SubjectProgressStats>;

    const calendar = getRoadmapCalendarStatus();
    const comparison = compareRoadmapProgress(calendar, stats);

    return generateRoadmapNotification(calendar, comparison);
  };

  const handleToggle = async (enabled: boolean) => {
    if (!settings || isSaving) return;

    if (enabled && !isReady) {
      Alert.alert(
        "Progress is loading",
        "Please wait until your study progress has finished loading.",
      );
      return;
    }

    setIsSaving(true);

    try {
      if (enabled) {
        const message = getCurrentMessage();

        if (!message) {
          Alert.alert(
            "Not enough progress data",
            "Your roadmap update cannot be generated yet.",
          );
          return;
        }

        await enableRoadmapNotifications(
          message,
          settings.hour,
          settings.minute,
        );
      } else {
        await disableRoadmapNotifications();
      }

      setSettings((current) => (current ? { ...current, enabled } : current));
    } catch (error) {
      Alert.alert(
        "Unable to update roadmap notifications",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTimeChange = async (
    unit: "hour" | "minute",
    direction: -1 | 1,
  ) => {
    if (!settings || isSaving) return;

    const next: RoadmapNotificationSettings = {
      ...settings,
      hour:
        unit === "hour" ? (settings.hour + direction + 24) % 24 : settings.hour,
      minute:
        unit === "minute"
          ? (settings.minute + direction * 5 + 60) % 60
          : settings.minute,
    };

    if (next.enabled && !isReady) {
      Alert.alert(
        "Progress is loading",
        "Please wait until your study progress has finished loading.",
      );
      return;
    }

    setIsSaving(true);

    try {
      if (next.enabled) {
        const message = getCurrentMessage();

        if (!message) {
          throw new Error(
            "A roadmap update cannot be generated from the current progress.",
          );
        }

        await enableRoadmapNotifications(message, next.hour, next.minute);
      } else {
        await saveRoadmapNotificationTime(next.hour, next.minute);
      }

      setSettings(next);
    } catch (error) {
      Alert.alert(
        "Unable to update roadmap reminder time",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  const disabled = isSaving;

  return (
    <View
      style={{
        borderRadius: 17,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
        padding: 16,
        marginBottom: 22,
      }}
    >
      <View
        style={{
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
          disabled={disabled}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primary,
          }}
          thumbColor="#FFFFFF"
          accessibilityLabel="Enable roadmap notifications"
        />
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: theme.colors.border,
          marginVertical: 15,
        }}
      />

      <Text
        style={{
          color: theme.colors.text,
          fontSize: 13,
          fontWeight: "700",
          marginBottom: 12,
        }}
      >
        Update time
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 9,
        }}
      >
        <View style={{ alignItems: "center", gap: 7 }}>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: 10,
            }}
          >
            Hour
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease roadmap hour"
              disabled={disabled}
              onPress={() => void handleTimeChange("hour", -1)}
              style={{
                width: 30,
                height: 32,
                borderRadius: 9,
                backgroundColor: theme.colors.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>−</Text>
            </Pressable>

            <Text
              style={{
                color: theme.colors.text,
                fontSize: 19,
                fontWeight: "800",
                minWidth: 25,
                textAlign: "center",
              }}
            >
              {formatHour(settings.hour)}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase roadmap hour"
              disabled={disabled}
              onPress={() => void handleTimeChange("hour", 1)}
              style={{
                width: 30,
                height: 32,
                borderRadius: 9,
                backgroundColor: theme.colors.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>+</Text>
            </Pressable>
          </View>
        </View>

        <Text
          style={{
            color: theme.colors.text,
            fontSize: 20,
            fontWeight: "800",
            marginBottom: 5,
          }}
        >
          :
        </Text>

        <View style={{ alignItems: "center", gap: 7 }}>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: 10,
            }}
          >
            Minute
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease roadmap minute"
              disabled={disabled}
              onPress={() => void handleTimeChange("minute", -1)}
              style={{
                width: 30,
                height: 32,
                borderRadius: 9,
                backgroundColor: theme.colors.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>−</Text>
            </Pressable>

            <Text
              style={{
                color: theme.colors.text,
                fontSize: 19,
                fontWeight: "800",
                minWidth: 25,
                textAlign: "center",
              }}
            >
              {formatMinute(settings.minute)}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase roadmap minute"
              disabled={disabled}
              onPress={() => void handleTimeChange("minute", 1)}
              style={{
                width: 30,
                height: 32,
                borderRadius: 9,
                backgroundColor: theme.colors.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: theme.colors.primaryStrong }}>+</Text>
            </Pressable>
          </View>
        </View>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 12,
            fontWeight: "800",
            marginBottom: 8,
          }}
        >
          {settings.hour >= 12 ? "PM" : "AM"}
        </Text>
      </View>

      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: 11,
          lineHeight: 17,
          marginTop: 14,
        }}
      >
        {settings.enabled
          ? "Your roadmap progress updates are active."
          : "Roadmap updates are currently turned off."}
      </Text>
    </View>
  );
}
