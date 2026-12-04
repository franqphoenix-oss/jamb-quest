import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { subjects, TOTAL_WEEKS } from "@/data/subjects";
import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";

import { styles } from "./ProgressScreen.styles";

export default function ProgressScreen() {
  const { theme } = useTheme();
  const { getSubjectStats, isReady } = useProgress();

  const stats = subjects.map((subject) => ({
    ...subject,
    ...getSubjectStats(subject.id),
  }));

  const totalCompletedWeeks = stats.reduce(
    (sum, item) => sum + item.completedWeeks,
    0,
  );
  const totalLessons = stats.reduce((sum, item) => sum + item.totalLessons, 0);
  const completedLessons = stats.reduce(
    (sum, item) => sum + item.completedLessons,
    0,
  );
  const passedQuizzes = stats.reduce(
    (sum, item) => sum + item.passedQuizzes,
    0,
  );
  const overallPercentage = Math.round(
    (totalCompletedWeeks / (TOTAL_WEEKS * subjects.length)) * 100,
  );

  const summaryCards = [
    {
      label: "Lessons completed",
      value: completedLessons,
      total: totalLessons,
      icon: "📚",
    },
    {
      label: "Quizzes passed",
      value: passedQuizzes,
      icon: "✓",
    },
    {
      label: "Weeks completed",
      value: totalCompletedWeeks,
      total: TOTAL_WEEKS * subjects.length,
      icon: "🏆",
    },
    {
      label: "Overall progress",
      value: `${overallPercentage}%`,
      icon: "🎯",
    },
  ];

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.heading, { color: theme.colors.text }]}>
          Your Progress
        </Text>

        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Every completed lesson brings you closer to your goal.
        </Text>

        {!isReady ? (
          <Text style={{ color: theme.colors.textSecondary }}>
            Loading your progress...
          </Text>
        ) : (
          <>
            <View style={styles.summaryGrid}>
              {summaryCards.map((item) => (
                <View
                  key={item.label}
                  style={[
                    styles.summaryCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text style={styles.summaryIcon}>{item.icon}</Text>

                  <Text
                    style={[styles.summaryValue, { color: theme.colors.text }]}
                  >
                    {item.value}
                    {item.total !== undefined ? `/${item.total}` : ""}
                  </Text>

                  <Text
                    style={[
                      styles.summaryLabel,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>

            <Text
              style={[styles.sectionTitle, { color: theme.colors.text }]}
            >
              Subject Breakdown
            </Text>

            {stats.map((item) => {
              const percentage = Math.round(
                (item.completedWeeks / TOTAL_WEEKS) * 100,
              );

              return (
                <View
                  key={item.id}
                  style={[
                    styles.subjectCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={styles.subjectHeader}>
                    <Text
                      style={[
                        styles.subjectName,
                        { color: theme.colors.text },
                      ]}
                    >
                      {item.name}
                    </Text>

                    <Text
                      style={[
                        styles.subjectCount,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {item.completedWeeks}/{TOTAL_WEEKS} weeks
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.track,
                      { backgroundColor: theme.colors.surfaceSubtle },
                    ]}
                  >
                    <View
                      style={[
                        styles.fill,
                        {
                          width: `${percentage}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>

                  <Text
                    style={[
                      styles.subjectDetail,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {item.completedLessons} lessons completed ·{" "}
                    {item.passedQuizzes} quizzes passed
                  </Text>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
