import { getLessons } from "@/data/lessons";
import { getQuizForWeek } from "@/data/quizRegistry";
import { createInitialProgress } from "@/data/progress";
import { TOTAL_WEEKS } from "@/data/subjects";
import type {
  ProgressData,
  QuizProgress,
  SubjectProgress,
} from "@/types/progress";
import type { SubjectId } from "@/types/subject";

const PASS_PERCENTAGE = 70;
const SUBJECT_IDS: SubjectId[] = [
  "mathematics",
  "physics",
  "chemistry",
  "english",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function getAvailableLessons(subjectId: SubjectId) {
  return Array.from({ length: TOTAL_WEEKS }, (_, index) =>
    getLessons(subjectId, index + 1),
  ).flat();
}

function getAvailableQuizzes(subjectId: SubjectId) {
  return Array.from({ length: TOTAL_WEEKS }, (_, index) =>
    getQuizForWeek(subjectId, index + 1),
  ).filter((quiz) => quiz !== undefined);
}

export function normalizeStoredProgress(value: unknown): ProgressData {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isRecord(value.subjects)
  ) {
    throw new Error("Stored learning progress has an invalid format.");
  }

  const normalized = createInitialProgress();

  for (const subjectId of SUBJECT_IDS) {
    const storedSubject = value.subjects[subjectId];

    if (
      !isRecord(storedSubject) ||
      !Array.isArray(storedSubject.completedLessons) ||
      !isRecord(storedSubject.quizzes)
    ) {
      throw new Error(`Stored progress for ${subjectId} is invalid.`);
    }

    const availableLessons = new Set(
      getAvailableLessons(subjectId).map((lesson) => lesson.id),
    );
    const completedLessons = [
      ...new Set(
        storedSubject.completedLessons.filter(
          (lessonId): lessonId is string =>
            typeof lessonId === "string" && availableLessons.has(lessonId),
        ),
      ),
    ];

    const availableQuizzes = new Map(
      getAvailableQuizzes(subjectId).map((quiz) => [quiz.id, quiz]),
    );
    const quizzes: SubjectProgress["quizzes"] = {};

    for (const [quizId, storedQuiz] of Object.entries(storedSubject.quizzes)) {
      const quiz = availableQuizzes.get(quizId);

      if (
        !quiz ||
        !isRecord(storedQuiz) ||
        !isInteger(storedQuiz.attempts) ||
        !isInteger(storedQuiz.latestScore) ||
        !isInteger(storedQuiz.bestScore) ||
        typeof storedQuiz.passed !== "boolean"
      ) {
        continue;
      }

      const attempts = storedQuiz.attempts;
      const latestScore = storedQuiz.latestScore;
      const storedBestScore = storedQuiz.bestScore;
      const maximumScore = quiz.questions.length;

      if (
        attempts < 1 ||
        latestScore < 0 ||
        latestScore > maximumScore ||
        storedBestScore < 0 ||
        storedBestScore > maximumScore
      ) {
        continue;
      }

      const bestScore = Math.max(latestScore, storedBestScore);
      quizzes[quizId] = {
        attempts,
        latestScore,
        bestScore,
        passed: (bestScore / maximumScore) * 100 >= PASS_PERCENTAGE,
      };
    }

    normalized.subjects[subjectId] = {
      completedLessons,
      quizzes,
    };
  }

  return normalized;
}
