import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { SubjectIcon } from "@/components/subjects/SubjectIcon";
import { WeekStatusIcon } from "@/components/progression/WeekStatusIcon";
import {
  getSubjectById,
  TOTAL_WEEKS,
} from "@/data/subjects";
import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";

import { styles } from "./ProgressionScreen.styles";

interface ProgressionScreenProps {
  subjectId: string;
}

export default function ProgressionScreen({
  subjectId,
}: ProgressionScreenProps) {
  const { theme } = useTheme();
  const { getCompletedWeeks, getWeekStatus, isWeekAvailable, isReady } =
    useProgress();

  const subject = getSubjectById(subjectId);

  if (!subject) {
    return (
      <SafeAreaView
        style={[styles.screen, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.content}>
          <Text style={{ color: theme.colors.text }}>Subject not found.</Text>
          <Pressable onPress={() => router.replace("/(tabs)/subjects")}>
            <Text style={{ color: theme.colors.primary, marginTop: 12 }}>
              Return to Subjects
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const completedWeeks = isReady ? getCompletedWeeks(subject.id) : 0;
  const weeks = Array.from({ length: TOTAL_WEEKS }, (_, index) => {
    const weekNumber = index + 1;
    return {
      weekNumber,
      status: getWeekStatus(subject.id, weekNumber),
    };
  });
  const currentWeek = completedWeeks + 1;
  const currentWeekHasContent =
    currentWeek <= TOTAL_WEEKS && isWeekAvailable(subject.id, currentWeek);
  const nextWeekHasContent =
    currentWeek < TOTAL_WEEKS &&
    isWeekAvailable(subject.id, currentWeek + 1);
  const unlockMessage =
    completedWeeks >= TOTAL_WEEKS
      ? "You have completed all 16 weeks!"
      : !currentWeekHasContent
        ? "More weeks will become available when their lessons and quizzes are added."
        : !nextWeekHasContent
          ? `Complete Week ${currentWeek}. More weeks will open when their study materials are added.`
          : `Complete Week ${currentWeek} to unlock Week ${currentWeek + 1}`;

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.topBar, { backgroundColor: subject.color }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.topTitle}>{subject.name}</Text>
        <Text style={styles.trophy}>🏆</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View
          style={[
            styles.subjectCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View
            style={[styles.iconBox, { backgroundColor: subject.softColor }]}
          >
            <SubjectIcon
              subjectId={subject.id}
              color={subject.color}
              size={31}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.subjectName, { color: theme.colors.text }]}>
              {subject.name}
            </Text>

            <Text
              style={[
                styles.subjectDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Build your skills, one week at a time.
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Your 16-week journey
        </Text>

        <View style={styles.weekGrid}>
          {weeks.map((week) => {
            const isCompleted = week.status === "completed";
            const isCurrent = week.status === "current";
            const isLocked = week.status === "locked";

            const tileBackground = isCompleted
              ? theme.colors.success
              : isCurrent
                ? theme.colors.primarySoft
                : theme.colors.surfaceSubtle;

            const tileBorder = isCurrent
              ? theme.colors.primary
              : theme.colors.border;

            const iconColor = isCompleted
              ? "#FFFFFF"
              : isCurrent
                ? theme.colors.primary
                : theme.colors.textSecondary;

            return (
              <Pressable
                key={week.weekNumber}
                disabled={!isReady || isLocked}
                accessibilityRole="button"
                accessibilityLabel={`Week ${week.weekNumber}, ${week.status}`}
                onPress={() => {
                  if (isCurrent || isCompleted) {
                    router.push({
                      pathname: "/subjects/[subjectId]/week/[weekNumber]",
                      params: {
                        subjectId: subject.id,
                        weekNumber: String(week.weekNumber),
                      },
                    });
                  }
                }}
                style={[
                  styles.weekTile,
                  {
                    backgroundColor: tileBackground,
                    borderColor: tileBorder,
                    opacity: isLocked ? 0.85 : 1,
                  },
                ]}
              >
                <WeekStatusIcon
                  status={week.status}
                  color={iconColor}
                  size={20}
                />

                <Text
                  style={[
                    styles.weekNumber,
                    {
                      color: isCompleted ? "#FFFFFF" : theme.colors.text,
                    },
                  ]}
                >
                  {week.weekNumber}
                </Text>

                <Text
                  style={[
                    styles.weekLabel,
                    {
                      color: isCompleted
                        ? "#FFFFFF"
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {isCompleted ? "Completed" : isCurrent ? "Current" : "Locked"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={[
            styles.unlockCard,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={styles.unlockIcon}>⭐</Text>

          <Text style={[styles.unlockText, { color: theme.colors.text }]}>
            {unlockMessage}
          </Text>

          <Text style={[styles.unlockArrow, { color: theme.colors.primary }]}>
            ›
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
