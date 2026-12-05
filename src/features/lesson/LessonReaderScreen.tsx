import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import {
  isActiveLessonBookmarked,
  setLessonBookmarked,
} from "@/database/repositories/progressRepository";
import { getSubjectById, TOTAL_WEEKS } from "@/data/subjects";
import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";
import { useStudyPack } from "@/hooks/useStudyPack";

import { styles } from "./LessonReaderScreen.styles";

interface LessonReaderScreenProps {
  subjectId: string;
  weekNumber: number;
}

export default function LessonReaderScreen({
  subjectId,
  weekNumber,
}: LessonReaderScreenProps) {
  const { theme, colorScheme } = useTheme();
  const { isReady, isLessonCompleted, recordLessonCompletion, getWeekStatus } =
    useProgress();
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [lessonIndex, setLessonIndex] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkSaving, setBookmarkSaving] = useState(false);

  const subject = getSubjectById(subjectId);
  const {
    pack,
    isLoading: isPackLoading,
    error: packError,
  } = useStudyPack(isReady && subject ? subject.id : null, weekNumber);
  const lessons = pack?.lessons ?? [];
  const lesson = lessons[lessonIndex];
  const lessonCompleted =
    subject && lesson && pack
      ? isLessonCompleted(subject.id, lesson.id, pack.packId, pack.version)
      : false;
  const isFirstLesson = lessonIndex === 0;
  const isLastLesson = lessonIndex === lessons.length - 1;

  useEffect(() => {
    let active = true;
    setIsBookmarked(false);
    if (!subject || !lesson || !pack) {
      return () => {
        active = false;
      };
    }

    void isActiveLessonBookmarked(subject.id, lesson.id)
      .then((bookmarked) => {
        if (active) {
          setIsBookmarked(bookmarked);
        }
      })
      .catch((error: unknown) => {
        console.error("Unable to load lesson bookmark:", error);
        if (active) {
          Alert.alert(
            "Unable to load bookmark",
            "Your saved bookmark could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [subject, lesson, pack]);

  const changeLesson = (nextIndex: number) => {
    setLessonIndex(nextIndex);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const toggleBookmark = () => {
    if (!subject || !lesson || !pack || bookmarkSaving) {
      return;
    }
    const nextValue = !isBookmarked;
    setBookmarkSaving(true);
    void setLessonBookmarked(
      subject.id,
      pack.packId,
      pack.version,
      lesson.id,
      nextValue,
    )
      .then(() => setIsBookmarked(nextValue))
      .catch((error: unknown) => {
        console.error("Unable to save lesson bookmark:", error);
        Alert.alert(
          "Unable to save bookmark",
          "Please try updating this bookmark again.",
        );
      })
      .finally(() => setBookmarkSaving(false));
  };

  const mutedButton = {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
  };

  if (!subject) {
    return (
      <SafeAreaView
        style={[styles.screen, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.content}>
          <Text style={{ color: theme.colors.text }}>Subject not found.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: theme.colors.primary }}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!isReady) {
    return (
      <SafeAreaView
        style={[styles.screen, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.content}>
          <Text style={{ color: theme.colors.textSecondary }}>
            Loading your progress...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const weekHasContent =
    Number.isInteger(weekNumber) &&
    weekNumber >= 1 &&
    weekNumber <= TOTAL_WEEKS &&
    lessons.length > 0 &&
    (!pack?.requiredQuiz || pack.questions.length > 0);
  const weekIsLocked =
    !weekHasContent || getWeekStatus(subject.id, weekNumber) === "locked";

  if (!weekHasContent || weekIsLocked) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        style={[styles.screen, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.content}>
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              Week locked
            </Text>
            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              {isPackLoading
                ? "Loading available study materials..."
                : packError
                  ? `Unable to load study materials: ${packError.message}`
                  : !weekHasContent
                    ? `Lessons and quiz materials for ${subject.name}, Week ${weekNumber}, are not available yet.`
                    : "Complete the current available week before continuing."}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.back()}
              style={{ marginTop: 16 }}
            >
              <Text style={{ color: theme.colors.primary, fontWeight: "700" }}>
                Back to progression
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back to weekly progression"
          onPress={() => router.back()}
        >
          <Text style={[styles.headerBack, { color: theme.colors.text }]}>
            ‹
          </Text>
        </Pressable>

        <Text
          numberOfLines={1}
          style={[styles.headerTitle, { color: theme.colors.text }]}
        >
          Week {weekNumber} · {subject.name}
        </Text>

        {lesson && (
          <Text
            accessibilityLabel={`Lesson ${lessonIndex + 1} of ${lessons.length}`}
            style={[
              styles.headerProgress,
              { color: theme.colors.textSecondary },
            ]}
          >
            {lessonIndex + 1}/{lessons.length}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isBookmarked ? "Remove bookmark" : "Bookmark lesson"
          }
          accessibilityState={{ selected: isBookmarked }}
          disabled={bookmarkSaving || !lesson}
          onPress={toggleBookmark}
        >
          <Text
            style={[
              styles.bookmark,
              {
                color: theme.colors.primary,
              },
            ]}
          >
            {isBookmarked ? "★" : "☆"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {!lesson ? (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.emptyIcon}>📚</Text>

            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              Lessons coming soon
            </Text>

            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              Learning materials for {subject.name}, Week {weekNumber}, will be
              added through the study-pack integration.
            </Text>
          </View>
        ) : (
          <>
            <Text style={[styles.lessonTitle, { color: theme.colors.text }]}>
              {lesson.title}
            </Text>

            <View
              style={[
                styles.sectionCard,
                styles.objectiveCard,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text style={styles.objectiveIcon}>🎯</Text>

              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.sectionHeading,
                    { color: theme.colors.primaryStrong },
                  ]}
                >
                  Learning Objective
                </Text>

                <Text
                  style={[styles.objectiveText, { color: theme.colors.text }]}
                >
                  {lesson.objectives[0] ?? "Study the lesson materials below."}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              {lesson.sections.map((section) => (
                <View key={`${lesson.id}-${section.id}`}>
                  <Text
                    style={[
                      styles.sectionHeading,
                      { color: theme.colors.text },
                    ]}
                  >
                    {section.heading}
                  </Text>
                  {section.content.split("\n").map((concept, index) => (
                    <Text
                      key={`${section.id}-line-${index}`}
                      style={[
                        styles.conceptText,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {concept}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {lesson.workedExamples[0] && (
              <View
                style={[
                  styles.exampleCard,
                  {
                    backgroundColor:
                      colorScheme === "dark" ? "#382B1C" : "#FFF0DC",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.exampleHeading,
                    { color: colorScheme === "dark" ? "#FFD18A" : "#713B12" },
                  ]}
                >
                  💡 Worked Example
                </Text>

                <Text
                  style={[styles.exampleQuestion, { color: theme.colors.text }]}
                >
                  {lesson.workedExamples[0].question}
                </Text>

                <Text
                  style={[styles.solutionLabel, { color: theme.colors.text }]}
                >
                  Solution:
                </Text>

                {lesson.workedExamples[0].solutionSteps.map((step, index) => (
                  <Text
                    key={`${lesson.id}-step-${index}`}
                    style={[styles.solutionText, { color: theme.colors.text }]}
                  >
                    {step}
                  </Text>
                ))}

                <Text style={[styles.answer, { color: theme.colors.text }]}>
                  Answer: {lesson.workedExamples[0].answer}
                </Text>
              </View>
            )}

            <Text
              style={[
                styles.lessonCount,
                { color: theme.colors.textSecondary },
              ]}
            >
              Lesson {lessonIndex + 1} of {lessons.length}
            </Text>

            {lesson && (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !isReady,
                  selected: lessonCompleted,
                }}
                disabled={!isReady}
                onPress={() => {
                  void recordLessonCompletion(subject.id, lesson.id).catch(
                    (error: unknown) => {
                      console.error("Unable to save lesson completion:", error);
                      Alert.alert(
                        "Unable to save progress",
                        "Please try marking the lesson complete again.",
                      );
                    },
                  );
                }}
                style={{
                  minHeight: 50,
                  borderRadius: 13,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: lessonCompleted
                    ? theme.colors.success
                    : theme.colors.primary,
                  marginBottom: 14,
                  opacity: isReady ? 1 : 0.5,
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "800",
                    fontSize: 13,
                  }}
                >
                  {lessonCompleted ? "✓ Lesson Completed" : "Mark as Completed"}
                </Text>
              </Pressable>
            )}

            <View style={styles.navigation}>
              <Pressable
                accessibilityRole="button"
                disabled={isFirstLesson}
                onPress={() => changeLesson(lessonIndex - 1)}
                style={[
                  styles.navButton,
                  mutedButton,
                  { opacity: isFirstLesson ? 0.45 : 1 },
                ]}
              >
                <Text style={[styles.navText, { color: theme.colors.primary }]}>
                  ← Previous
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={isLastLesson}
                onPress={() => changeLesson(lessonIndex + 1)}
                style={[
                  styles.navButton,
                  {
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary,
                    opacity: isLastLesson ? 0.45 : 1,
                  },
                ]}
              >
                <Text style={[styles.navText, { color: "#FFFFFF" }]}>
                  Next Lesson →
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
