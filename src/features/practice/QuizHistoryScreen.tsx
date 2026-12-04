import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getQuizAttemptHistory,
  getQuizAttemptQuestions,
  type QuizAttemptQuestionRecord,
  type QuizAttemptSummary,
} from "@/database/repositories/quizRepository";
import { useTheme } from "@/hooks/useTheme";

interface QuestionSnapshot {
  question: string;
  options: string[];
  explanation: string;
}

function parseQuestionSnapshot(value: string): QuestionSnapshot {
  const parsed: unknown = JSON.parse(value);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("question" in parsed) ||
    !("options" in parsed) ||
    !("explanation" in parsed) ||
    typeof parsed.question !== "string" ||
    !Array.isArray(parsed.options) ||
    !parsed.options.every((option) => typeof option === "string") ||
    typeof parsed.explanation !== "string"
  ) {
    throw new Error("A saved quiz question has an invalid snapshot.");
  }
  return {
    question: parsed.question,
    options: parsed.options,
    explanation: parsed.explanation,
  };
}

export default function QuizHistoryScreen() {
  const { theme } = useTheme();
  const [attempts, setAttempts] = useState<QuizAttemptSummary[]>([]);
  const [selectedAttempt, setSelectedAttempt] =
    useState<QuizAttemptSummary | null>(null);
  const [questions, setQuestions] = useState<QuizAttemptQuestionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setError(null);
    try {
      setAttempts(await getQuizAttemptHistory());
    } catch (loadError) {
      console.error("Unable to load quiz history:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load quiz history.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const openAttempt = async (attempt: QuizAttemptSummary) => {
    setSelectedAttempt(attempt);
    setQuestions([]);
    setError(null);
    try {
      setQuestions(await getQuizAttemptQuestions(attempt.attemptId));
    } catch (loadError) {
      console.error("Unable to load saved quiz answers:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load saved answers.",
      );
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <Text style={{ color: theme.colors.primary, fontWeight: "700" }}>
            ‹ Back
          </Text>
        </Pressable>
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 25,
            fontWeight: "800",
            marginTop: 22,
          }}
        >
          Quiz History
        </Text>

        {selectedAttempt ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSelectedAttempt(null);
                setQuestions([]);
              }}
              style={{ marginTop: 14 }}
            >
              <Text style={{ color: theme.colors.primary, fontWeight: "700" }}>
                ‹ All attempts
              </Text>
            </Pressable>
            <View
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
                borderRadius: 15,
                padding: 15,
                marginTop: 14,
              }}
            >
              <Text
                style={{
                  color: theme.colors.text,
                  fontSize: 16,
                  fontWeight: "800",
                }}
              >
                {selectedAttempt.score}/{selectedAttempt.totalQuestions} ·{" "}
                {Math.round(selectedAttempt.percentage)}%
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 12,
                  marginTop: 5,
                }}
              >
                {selectedAttempt.packId} v{selectedAttempt.packVersion} ·{" "}
                {new Date(selectedAttempt.completedAt).toLocaleString()}
              </Text>
            </View>
            {error ? (
              <Text style={{ color: theme.colors.danger, marginTop: 14 }}>
                {error}
              </Text>
            ) : (
              questions.map((record, index) => {
                const question = parseQuestionSnapshot(
                  record.questionSnapshot,
                );
                return (
                  <View
                    key={`${record.packId}@${record.packVersion}:${record.questionId}`}
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderWidth: 1,
                      borderRadius: 15,
                      padding: 15,
                      marginTop: 12,
                    }}
                  >
                    <Text
                      style={{
                        color: theme.colors.text,
                        fontWeight: "700",
                        marginBottom: 9,
                      }}
                    >
                      {index + 1}. {question.question}
                    </Text>
                    {question.options.map((option, optionIndex) => (
                      <Text
                        key={`${record.questionId}-option-${optionIndex}`}
                        style={{
                          color:
                            optionIndex === record.correctAnswer
                              ? theme.colors.success
                              : optionIndex === record.selectedAnswer
                                ? theme.colors.danger
                                : theme.colors.textSecondary,
                          fontSize: 12,
                          lineHeight: 19,
                        }}
                      >
                        {String.fromCharCode(65 + optionIndex)}. {option}
                      </Text>
                    ))}
                    <Text
                      style={{
                        color: theme.colors.textSecondary,
                        fontSize: 12,
                        lineHeight: 18,
                        marginTop: 8,
                      }}
                    >
                      {question.explanation}
                    </Text>
                  </View>
                );
              })
            )}
          </>
        ) : isLoading ? (
          <Text style={{ color: theme.colors.textSecondary, marginTop: 18 }}>
            Loading quiz history...
          </Text>
        ) : error ? (
          <Text style={{ color: theme.colors.danger, marginTop: 18 }}>
            {error}
          </Text>
        ) : attempts.length === 0 ? (
          <Text style={{ color: theme.colors.textSecondary, marginTop: 18 }}>
            No saved quiz attempts yet.
          </Text>
        ) : (
          attempts.map((attempt) => (
            <Pressable
              key={attempt.attemptId}
              accessibilityRole="button"
              onPress={() => void openAttempt(attempt)}
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
                borderRadius: 15,
                padding: 15,
                marginTop: 12,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    color: theme.colors.text,
                    fontSize: 14,
                    fontWeight: "800",
                  }}
                >
                  {attempt.packId} · Week {attempt.weekNumber}
                </Text>
                <Text
                  style={{
                    color: attempt.passed
                      ? theme.colors.success
                      : theme.colors.textSecondary,
                    fontWeight: "800",
                  }}
                >
                  {attempt.score}/{attempt.totalQuestions}
                </Text>
              </View>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 12,
                  marginTop: 5,
                }}
              >
                {attempt.quizType} · Version {attempt.packVersion} ·{" "}
                {new Date(attempt.completedAt).toLocaleString()}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
