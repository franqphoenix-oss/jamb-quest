import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { getLessons } from "@/data/lessons";
import { getSubjectById } from "@/data/subjects";
import { useTheme } from "@/hooks/useTheme";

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
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [lessonIndex, setLessonIndex] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const subject = getSubjectById(subjectId);
  const lessons = subject ? getLessons(subject.id, weekNumber) : [];

  const lesson = lessons[lessonIndex];
  const isFirstLesson = lessonIndex === 0;
  const isLastLesson = lessonIndex === lessons.length - 1;

  const changeLesson = (nextIndex: number) => {
    setLessonIndex(nextIndex);
    setIsBookmarked(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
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

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isBookmarked ? "Remove bookmark" : "Bookmark lesson"
          }
          accessibilityState={{ selected: isBookmarked }}
          onPress={() => setIsBookmarked((value) => !value)}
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
                  {lesson.objective}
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
              <Text
                style={[styles.sectionHeading, { color: theme.colors.text }]}
              >
                Key Concepts
              </Text>

              {lesson.keyConcepts.map((concept, index) => (
                <Text
                  key={`${lesson.id}-concept-${index}`}
                  style={[
                    styles.conceptText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  • {concept}
                </Text>
              ))}
            </View>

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
                {lesson.workedExample.question}
              </Text>

              <Text
                style={[styles.solutionLabel, { color: theme.colors.text }]}
              >
                Solution:
              </Text>

              {lesson.workedExample.solutionSteps.map((step, index) => (
                <Text
                  key={`${lesson.id}-step-${index}`}
                  style={[styles.solutionText, { color: theme.colors.text }]}
                >
                  {step}
                </Text>
              ))}

              <Text style={[styles.answer, { color: theme.colors.text }]}>
                Answer: {lesson.workedExample.answer}
              </Text>
            </View>

            <Text
              style={[
                styles.lessonCount,
                { color: theme.colors.textSecondary },
              ]}
            >
              Lesson {lessonIndex + 1} of {lessons.length}
            </Text>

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
