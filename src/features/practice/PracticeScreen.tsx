import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";
import { useStudyPack } from "@/hooks/useStudyPack";
import { selectQuizQuestions } from "@/quiz/quizEngine";
import { subjects } from "@/data/subjects";
import type { SubjectId } from "@/types/subject";

import { styles } from "./PracticeScreen.styles";

const letters = ["A", "B", "C", "D"];

export default function PracticeScreen() {
  const { theme } = useTheme();
  const { recordQuizSession, isReady } = useProgress();
  const [subjectId, setSubjectId] = useState<SubjectId>("mathematics");
  const { pack, isLoading } = useStudyPack(
    isReady ? subjectId : null,
    1,
  );

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [startedAt, setStartedAt] = useState(() => new Date().toISOString());
  const attemptFinishing = useRef(false);

  const questionRefs = useMemo(
    () =>
      pack
        ? selectQuizQuestions([pack], {
            type: "weekly",
            count: pack.questions.length,
          })
        : [],
    [pack],
  );
  const questions = questionRefs.map((reference) => reference.question);
  const question = questions[questionIndex];

  useEffect(() => {
    setQuestionIndex(0);
    setAnswers({});
    setFinished(false);
    setStartedAt(new Date().toISOString());
    attemptFinishing.current = false;
  }, [pack?.packId, pack?.version]);

  const selectedAnswer = answers[questionIndex];
  const hasAnswered = selectedAnswer !== undefined;

  const score = questions.reduce((total, item, index) => {
    return total + (answers[index] === item.correctAnswer ? 1 : 0);
  }, 0);

  const progress = finished
    ? 100
    : ((questionIndex + 1) / questions.length) * 100;

  const selectAnswer = (optionIndex: number) => {
    if (hasAnswered) return;

    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));
  };

  const finishQuiz = () => {
    if (!isReady || !pack || attemptFinishing.current) {
      return;
    }

    attemptFinishing.current = true;

    void recordQuizSession({
      subjectId: pack.subjectId,
      type: "weekly",
      startedAt,
      questions: questionRefs,
      selectedAnswers: answers,
    })
      .then(() => setFinished(true))
      .catch((error: unknown) => {
        attemptFinishing.current = false;
        console.error("Unable to save quiz attempt:", error);
        Alert.alert(
          "Unable to save quiz result",
          "Please try submitting your quiz again.",
        );
      });
  };

  const nextQuestion = () => {
    if (questionIndex === questions.length - 1) {
      finishQuiz();
      return;
    }

    setQuestionIndex((previous) => previous + 1);
  };

  const restartQuiz = () => {
    setQuestionIndex(0);
    setAnswers({});
    setFinished(false);
    setStartedAt(new Date().toISOString());
    attemptFinishing.current = false;
  };

  const subjectSelector = (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 16,
      }}
    >
      {subjects.map((subject) => {
        const selected = subject.id === subjectId;
        return (
          <Pressable
            key={subject.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => setSubjectId(subject.id)}
            style={{
              backgroundColor: selected
                ? theme.colors.primary
                : theme.colors.surface,
              borderColor: selected
                ? theme.colors.primary
                : theme.colors.border,
              borderWidth: 1,
              borderRadius: 18,
              paddingVertical: 7,
              paddingHorizontal: 11,
            }}
          >
            <Text
              style={{
                color: selected ? "#FFFFFF" : theme.colors.textSecondary,
                fontSize: 11,
                fontWeight: "700",
              }}
            >
              {subject.shortName}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (!isReady || isLoading) {
    return (
      <SafeAreaView
        edges={["top"]}
        style={[styles.screen, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.content}>
          <Text style={[styles.heading, { color: theme.colors.text }]}>
            Practice
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Loading your study materials...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!pack || questions.length === 0) {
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
            Practice
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Test what you've learned and build your confidence.
          </Text>
          {subjectSelector}
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.resultIcon}>📚</Text>
            <Text style={[styles.resultTitle, { color: theme.colors.text }]}>
              No practice pack available
            </Text>
            <Text
              style={[
                styles.resultDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Import a verified study pack to add practice questions.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/study-packs")}
              style={[
                styles.primaryButton,
                { backgroundColor: theme.colors.primary, width: "100%" },
              ]}
            >
              <Text style={styles.primaryButtonText}>Manage Study Packs</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!question) {
    throw new Error("The current practice question is unavailable.");
  }

  const getOptionColors = (optionIndex: number) => {
    if (!hasAnswered) {
      return {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        textColor: theme.colors.text,
      };
    }

    if (optionIndex === question.correctAnswer) {
      return {
        backgroundColor: theme.colors.success + "18",
        borderColor: theme.colors.success,
        textColor: theme.colors.success,
      };
    }

    if (optionIndex === selectedAnswer) {
      return {
        backgroundColor: theme.colors.danger + "15",
        borderColor: theme.colors.danger,
        textColor: theme.colors.danger,
      };
    }

    return {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      textColor: theme.colors.textSecondary,
    };
  };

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
          Practice
        </Text>

        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Test what you've learned and build your confidence.
        </Text>
        {subjectSelector}

        {!finished ? (
          <View
            style={[
              styles.quizCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.quizTop}>
              <Text style={[styles.quizLabel, { color: theme.colors.primary }]}>
                {pack.title}
              </Text>

              <Text
                style={[styles.counter, { color: theme.colors.textSecondary }]}
              >
                {questionIndex + 1} / {questions.length}
              </Text>
            </View>

            <View
              style={[
                styles.progressTrack,
                { backgroundColor: theme.colors.surfaceSubtle },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor: theme.colors.primary,
                  },
                ]}
              />
            </View>

            <Text style={[styles.question, { color: theme.colors.text }]}>
              {question.question}
            </Text>

            {question.options.map((option, index) => {
              const colors = getOptionColors(index);

              return (
                <Pressable
                  key={`${question.id}-${index}`}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: selectedAnswer === index,
                    disabled: hasAnswered,
                  }}
                  disabled={hasAnswered}
                  onPress={() => selectAnswer(index)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: colors.backgroundColor,
                      borderColor: colors.borderColor,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.optionLetter,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLetterText,
                        { color: theme.colors.text },
                      ]}
                    >
                      {letters[index]}
                    </Text>
                  </View>

                  <Text
                    style={[styles.optionText, { color: colors.textColor }]}
                  >
                    {option}
                  </Text>

                  {hasAnswered && index === question.correctAnswer && (
                    <Text style={{ color: theme.colors.success }}>✓</Text>
                  )}
                </Pressable>
              );
            })}

            {hasAnswered && (
              <View
                style={[
                  styles.feedback,
                  {
                    backgroundColor:
                      selectedAnswer === question.correctAnswer
                        ? theme.colors.success + "18"
                        : theme.colors.danger + "15",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.feedbackTitle,
                    {
                      color:
                        selectedAnswer === question.correctAnswer
                          ? theme.colors.success
                          : theme.colors.danger,
                    },
                  ]}
                >
                  {selectedAnswer === question.correctAnswer
                    ? "Correct answer!"
                    : "Not quite. Keep learning!"}
                </Text>

                <Text
                  style={[styles.feedbackText, { color: theme.colors.text }]}
                >
                  {question.explanation}
                </Text>
              </View>
            )}

            {hasAnswered && (
              <Pressable
                accessibilityRole="button"
                disabled={
                  questionIndex === questions.length - 1 && !isReady
                }
                onPress={nextQuestion}
                style={[
                  styles.primaryButton,
                  {
                    backgroundColor: theme.colors.primary,
                    opacity:
                      questionIndex === questions.length - 1 && !isReady
                        ? 0.5
                        : 1,
                  },
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  {questionIndex === questions.length - 1
                    ? "View Results"
                    : "Next Question →"}
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.resultIcon}>
              {score >= 4 ? "🏆" : score >= 3 ? "🎯" : "📚"}
            </Text>

            <Text style={[styles.resultTitle, { color: theme.colors.text }]}>
              Practice completed!
            </Text>

            <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
              {score}/{questions.length}
            </Text>

            <Text
              style={[
                styles.resultDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              You answered {score} questions correctly out of {questions.length}
              . Review the lessons and keep improving.
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={restartQuiz}
              style={[
                styles.primaryButton,
                {
                  backgroundColor: theme.colors.primary,
                  width: "100%",
                  marginTop: 24,
                },
              ]}
            >
              <Text style={styles.primaryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
