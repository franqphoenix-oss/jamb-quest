import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { AppHeader } from "@/components/layout/AppHeader";
import { SubjectIcon } from "@/components/subjects/SubjectIcon";
import { subjects, TOTAL_WEEKS } from "@/data/subjects";
import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";

import { styles } from "./SubjectsScreen.styles";

export default function SubjectsScreen() {
  const { theme } = useTheme();
  const { getSubjectStats, isReady } = useProgress();

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <AppHeader />

        <Text style={[styles.heading, { color: theme.colors.text }]}>
          Select a Subject
        </Text>

        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Choose a subject to continue your JAMB preparation.
        </Text>

        <View style={styles.list}>
          {subjects.map((subject) => {
            const completedWeeks = isReady
              ? getSubjectStats(subject.id).completedWeeks
              : 0;

            const progress = (completedWeeks / TOTAL_WEEKS) * 100;

            return (
              <Pressable
                key={subject.id}
                accessibilityRole="button"
                accessibilityLabel={`${subject.name}, ${completedWeeks} of ${TOTAL_WEEKS} weeks completed`}
                onPress={() =>
                  router.push({
                    pathname: "/subjects/[subjectId]",
                    params: { subjectId: subject.id },
                  })
                }
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: subject.softColor },
                  ]}
                >
                  <SubjectIcon
                    subjectId={subject.id}
                    color={subject.color}
                    size={31}
                  />
                </View>

                <View style={styles.details}>
                  <Text
                    style={[styles.subjectName, { color: theme.colors.text }]}
                  >
                    {subject.name}
                  </Text>

                  <Text
                    style={[
                      styles.description,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    16 weekly levels · 280+ ready
                  </Text>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: theme.colors.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progress}%`,
                          backgroundColor: subject.color,
                        },
                      ]}
                    />
                  </View>
                </View>

                <Text
                  style={[styles.progressCount, { color: theme.colors.text }]}
                >
                  {completedWeeks}/{TOTAL_WEEKS}
                </Text>

                <Text
                  style={[styles.arrow, { color: theme.colors.textSecondary }]}
                >
                  ›
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
