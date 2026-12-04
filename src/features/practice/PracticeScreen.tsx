import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { mathematicsPractice } from "@/data/quizzes";
import { useTheme } from "@/hooks/useTheme";

import { styles } from "./PracticeScreen.styles";

const letters = ["A", "B", "C", "D"];

export default function PracticeScreen() {
  const { theme } = useTheme();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const questions = mathematicsPractice.questions;
  const question = questions[questionIndex];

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

  const nextQuestion = () => {
    if (questionIndex === questions.length - 1) {
      setFinished(true);
      return;
    }

    setQuestionIndex((previous) => previous + 1);
  };

  const restartQuiz = () => {
    setQuestionIndex(0);
    setAnswers({});
    setFinished(false);
  };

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
                {mathematicsPractice.title}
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
                onPress={nextQuestion}
                style={[
                  styles.primaryButton,
                  { backgroundColor: theme.colors.primary },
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
