import { getPackRecord } from "@/database/repositories/packRepository";
import {
  saveQuizAttempt as persistQuizAttempt,
  type QuizAttemptSummary,
} from "@/database/repositories/quizRepository";
import { loadStudyPack } from "@/content/services/studyPackService";
import type { QuizQuestionRef, QuizType } from "@/quiz/quizEngine";
import type { SubjectId } from "@/types/subject";

export interface SubmitQuizInput {
  subjectId: SubjectId;
  type: QuizType;
  startedAt: string;
  questions: QuizQuestionRef[];
  selectedAnswers: Record<number, number>;
}

function createAttemptId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export async function submitQuiz(
  input: SubmitQuizInput,
): Promise<QuizAttemptSummary> {
  if (input.questions.length === 0) {
    throw new Error("A quiz must contain at least one question.");
  }
  const startedAtDate = new Date(input.startedAt);
  const completedAtDate = new Date();
  if (
    Number.isNaN(startedAtDate.getTime()) ||
    startedAtDate.getTime() > completedAtDate.getTime()
  ) {
    throw new Error("The quiz start time is invalid.");
  }

  const packs = new Map<string, Awaited<ReturnType<typeof loadStudyPack>>>();
  const savedQuestions = [];
  const seenQuestions = new Set<string>();
  let score = 0;

  for (let index = 0; index < input.questions.length; index += 1) {
    const reference = input.questions[index];
    if (reference.subjectId !== input.subjectId) {
      throw new Error("Quiz questions must belong to a single subject.");
    }

    const packKey = `${reference.packId}@${reference.packVersion}`;
    const questionKey = `${packKey}:${reference.question.id}`;
    if (seenQuestions.has(questionKey)) {
      throw new Error(`Question ${reference.question.id} appears more than once.`);
    }
    seenQuestions.add(questionKey);
    let pack = packs.get(packKey);
    if (!pack) {
      const record = await getPackRecord(reference.packId, reference.packVersion);
      if (!record || record.subjectId !== input.subjectId) {
        throw new Error(
          `Quiz source pack ${packKey} is no longer installed for this subject.`,
        );
      }
      pack = await loadStudyPack(record);
      packs.set(packKey, pack);
    }
    if (reference.weekNumber !== pack.weekNumber) {
      throw new Error(`Quiz question ${reference.question.id} has an invalid week.`);
    }

    const sourceQuestion = pack.questions.find(
      (question) => question.id === reference.question.id,
    );
    if (!sourceQuestion) {
      throw new Error(
        `Question ${reference.question.id} is not present in ${packKey}.`,
      );
    }

    const selectedAnswer = input.selectedAnswers[index] ?? null;
    if (
      selectedAnswer !== null &&
      (!Number.isInteger(selectedAnswer) ||
        selectedAnswer < 0 ||
        selectedAnswer >= sourceQuestion.options.length)
    ) {
      throw new Error(`Selected answer for question ${index + 1} is invalid.`);
    }
    const isCorrect = selectedAnswer === sourceQuestion.correctAnswer;
    if (isCorrect) {
      score += 1;
    }
    savedQuestions.push({
      packId: pack.packId,
      packVersion: pack.version,
      questionId: sourceQuestion.id,
      selectedAnswer,
      correctAnswer: sourceQuestion.correctAnswer,
      isCorrect,
      questionSnapshot: JSON.stringify(sourceQuestion),
    });
  }

  const totalQuestions = input.questions.length;
  const percentage = (score / totalQuestions) * 100;
  const passed = percentage >= 70;
  const firstQuestion = input.questions[0];
  const primaryPack = packs.get(
    `${firstQuestion.packId}@${firstQuestion.packVersion}`,
  );
  if (!primaryPack) {
    throw new Error("The primary quiz source pack is unavailable.");
  }
  const uniquePacks = [...packs.values()].map((pack) => ({
    packId: pack.packId,
    version: pack.version,
  }));
  const completedAt = completedAtDate.toISOString();

  return persistQuizAttempt({
    attemptId: createAttemptId(),
    subjectId: input.subjectId,
    packId: firstQuestion.packId,
    packVersion: firstQuestion.packVersion,
    weekNumber: primaryPack.weekNumber,
    quizType: input.type,
    score,
    totalQuestions,
    percentage,
    passed,
    startedAt: startedAtDate.toISOString(),
    completedAt,
    durationSeconds: Math.floor(
      (completedAtDate.getTime() - startedAtDate.getTime()) / 1000,
    ),
    packs: uniquePacks,
    questions: savedQuestions,
  });
}
