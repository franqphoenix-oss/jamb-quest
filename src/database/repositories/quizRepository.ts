import type { SQLiteDatabase } from "expo-sqlite";

import { getDatabase, withWriteTransaction } from "@/database/database";
import type { QuizType } from "@/quiz/quizEngine";
import type { SubjectId } from "@/types/subject";

export interface QuizAttemptQuestionInput {
  packId: string;
  packVersion: number;
  questionId: string;
  selectedAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  questionSnapshot: string;
}

export interface QuizAttemptInput {
  attemptId: string;
  subjectId: SubjectId;
  packId: string;
  packVersion: number;
  weekNumber: number;
  quizType: QuizType;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  packs: Array<{ packId: string; version: number }>;
  questions: QuizAttemptQuestionInput[];
}

export interface QuizAttemptSummary {
  attemptId: string;
  subjectId: SubjectId;
  packId: string;
  packVersion: number;
  weekNumber: number;
  quizType: QuizType;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
}

function recordSummary(row: {
  attempt_id: string;
  subject_id: SubjectId;
  pack_id: string | null;
  pack_version: number | null;
  week_number: number;
  quiz_type: QuizType;
  score: number;
  total_questions: number;
  percentage: number;
  passed: number;
  started_at: string;
  completed_at: string;
  duration_seconds: number;
}): QuizAttemptSummary {
  if (row.pack_id === null || row.pack_version === null) {
    throw new Error(`Quiz attempt ${row.attempt_id} has no source pack.`);
  }
  return {
    attemptId: row.attempt_id,
    subjectId: row.subject_id,
    packId: row.pack_id,
    packVersion: row.pack_version,
    weekNumber: row.week_number,
    quizType: row.quiz_type,
    score: row.score,
    totalQuestions: row.total_questions,
    percentage: row.percentage,
    passed: row.passed === 1,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    durationSeconds: row.duration_seconds,
  };
}

export async function saveQuizAttempt(
  input: QuizAttemptInput,
): Promise<QuizAttemptSummary> {
  return withWriteTransaction(async (transaction) => {
    await transaction.runAsync(
      `INSERT INTO quiz_attempts (
        attempt_id, subject_id, pack_id, pack_version, week_number, quiz_type,
        score, total_questions, percentage, passed, started_at, completed_at,
        duration_seconds
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.attemptId,
        input.subjectId,
        input.packId,
        input.packVersion,
        input.weekNumber,
        input.quizType,
        input.score,
        input.totalQuestions,
        input.percentage,
        input.passed ? 1 : 0,
        input.startedAt,
        input.completedAt,
        input.durationSeconds,
      ],
    );

    const uniquePacks = new Map(
      input.packs.map((pack) => [`${pack.packId}@${pack.version}`, pack]),
    );
    for (const pack of uniquePacks.values()) {
      await transaction.runAsync(
        `INSERT INTO quiz_attempt_packs (attempt_id, pack_id, pack_version)
          VALUES (?, ?, ?)`,
        [input.attemptId, pack.packId, pack.version],
      );
    }

    for (let index = 0; index < input.questions.length; index += 1) {
      const question = input.questions[index];
      await transaction.runAsync(
        `INSERT INTO quiz_attempt_questions (
          attempt_id, question_order, pack_id, pack_version, question_id,
          selected_answer, correct_answer, is_correct, question_snapshot
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.attemptId,
          index,
          question.packId,
          question.packVersion,
          question.questionId,
          question.selectedAnswer,
          question.correctAnswer,
          question.isCorrect ? 1 : 0,
          question.questionSnapshot,
        ],
      );
    }

    await transaction.runAsync(
      `INSERT INTO quiz_progress (
        subject_id, pack_id, pack_version, quiz_type, attempt_count,
        latest_score, best_score, total_questions, passed
      ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
      ON CONFLICT(subject_id, pack_id, pack_version, quiz_type) DO UPDATE SET
        attempt_count = quiz_progress.attempt_count + 1,
        latest_score = excluded.latest_score,
        best_score = MAX(quiz_progress.best_score, excluded.best_score),
        total_questions = excluded.total_questions,
        passed = MAX(quiz_progress.passed, excluded.passed)`,
      [
        input.subjectId,
        input.packId,
        input.packVersion,
        input.quizType,
        input.score,
        input.score,
        input.totalQuestions,
        input.passed ? 1 : 0,
      ],
    );

    const row = await transaction.getFirstAsync<{
      attempt_id: string;
      subject_id: SubjectId;
      pack_id: string | null;
      pack_version: number | null;
      week_number: number;
      quiz_type: QuizType;
      score: number;
      total_questions: number;
      percentage: number;
      passed: number;
      started_at: string;
      completed_at: string;
      duration_seconds: number;
    }>(
      `SELECT attempt_id, subject_id, pack_id, pack_version, week_number,
        quiz_type, score, total_questions, percentage, passed, started_at,
        completed_at, duration_seconds
        FROM quiz_attempts WHERE attempt_id = ?`,
      [input.attemptId],
    );
    if (!row) {
      throw new Error("Saved quiz attempt could not be read back.");
    }
    return recordSummary(row);
  });
}

export async function getQuizAttemptHistory(
  subjectId?: SubjectId,
): Promise<QuizAttemptSummary[]> {
  const database = await getDatabase();
  const query = `SELECT attempt_id, subject_id, pack_id, pack_version,
      week_number, quiz_type, score, total_questions, percentage, passed,
      started_at, completed_at, duration_seconds
    FROM quiz_attempts
    ${subjectId ? "WHERE subject_id = ?" : ""}
    ORDER BY completed_at DESC`;
  const rows = subjectId
    ? await database.getAllAsync<Parameters<typeof recordSummary>[0]>(
        query,
        [subjectId],
      )
    : await database.getAllAsync<Parameters<typeof recordSummary>[0]>(query);
  return rows.map(recordSummary);
}

export interface QuizAttemptQuestionRecord {
  questionId: string;
  packId: string;
  packVersion: number;
  selectedAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  questionSnapshot: string;
}

export async function getQuizAttemptQuestions(
  attemptId: string,
): Promise<QuizAttemptQuestionRecord[]> {
  const database: SQLiteDatabase = await getDatabase();
  const rows = await database.getAllAsync<{
    question_id: string;
    pack_id: string;
    pack_version: number;
    selected_answer: number | null;
    correct_answer: number;
    is_correct: number;
    question_snapshot: string;
  }>(
    `SELECT question_id, pack_id, pack_version, selected_answer,
      correct_answer, is_correct, question_snapshot
      FROM quiz_attempt_questions
      WHERE attempt_id = ?
      ORDER BY question_order`,
    [attemptId],
  );
  return rows.map((row) => ({
    questionId: row.question_id,
    packId: row.pack_id,
    packVersion: row.pack_version,
    selectedAnswer: row.selected_answer,
    correctAnswer: row.correct_answer,
    isCorrect: row.is_correct === 1,
    questionSnapshot: row.question_snapshot,
  }));
}
