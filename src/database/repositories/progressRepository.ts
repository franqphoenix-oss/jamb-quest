import { getDatabase, withWriteTransaction } from "@/database/database";
import { getBundledPack } from "@/content/registry/packRegistry";
import { createInitialProgress } from "@/data/progress";
import { TOTAL_WEEKS } from "@/data/subjects";
import {
  getInstalledPacks,
  getPackLessonIndex,
} from "@/database/repositories/packRepository";
import type {
  ProgressData,
  SubjectProgressStats,
} from "@/types/progress";
import type { SubjectId, WeekStatus } from "@/types/subject";

const SUBJECT_IDS: SubjectId[] = [
  "mathematics",
  "physics",
  "chemistry",
  "english",
];

function emptyStats(): SubjectProgressStats {
  return {
    completedWeeks: 0,
    currentWeek: 1,
    completedLessons: 0,
    passedQuizzes: 0,
    totalLessons: 0,
  };
}

export interface ProgressSnapshot {
  progress: ProgressData;
  stats: Record<SubjectId, SubjectProgressStats>;
  completedLessonKeys: Array<{
    subjectId: SubjectId;
    packId: string;
    packVersion: number;
    lessonId: string;
  }>;
  availableWeeks: Record<SubjectId, number[]>;
}

function getQuizProgressId(
  packId: string,
  version: number,
  quizType: string,
): string {
  const bundled = getBundledPack(packId, version);
  return bundled?.legacyQuizIds?.[0] ?? `${packId}@${version}:${quizType}`;
}

export async function getProgressSnapshot(): Promise<ProgressSnapshot> {
  const database = await getDatabase();
  const progress = createInitialProgress();
  const completedLessons = await database.getAllAsync<{
    subject_id: SubjectId;
    pack_id: string;
    pack_version: number;
    lesson_id: string;
  }>(
    `SELECT DISTINCT subject_id, pack_id, pack_version, lesson_id
      FROM lesson_progress`,
  );
  const completedLessonKeys = new Set<string>();
  for (const row of completedLessons) {
    completedLessonKeys.add(
      `${row.pack_id}@${row.pack_version}:${row.lesson_id}`,
    );
    const lessons = progress.subjects[row.subject_id].completedLessons;
    if (!lessons.includes(row.lesson_id)) {
      lessons.push(row.lesson_id);
    }
  }

  const quizSummaries = await database.getAllAsync<{
    subject_id: SubjectId;
    pack_id: string;
    pack_version: number;
    quiz_type: string;
    attempt_count: number;
    latest_score: number;
    best_score: number;
    total_questions: number;
    passed: number;
  }>(
    `SELECT subject_id, pack_id, pack_version, quiz_type, attempt_count,
      latest_score, best_score, total_questions, passed
      FROM quiz_progress`,
  );
  for (const row of quizSummaries) {
    const quizId = getQuizProgressId(
      row.pack_id,
      row.pack_version,
      row.quiz_type,
    );
    progress.subjects[row.subject_id].quizzes[quizId] = {
      attempts: row.attempt_count,
      latestScore: row.latest_score,
      bestScore: row.best_score,
      passed: row.passed === 1,
    };
  }

  const packs = await getInstalledPacks();
  const activePacks = packs.filter((pack) => pack.isActive);
  const availableWeeks: Record<SubjectId, number[]> = {
    mathematics: [],
    physics: [],
    chemistry: [],
    english: [],
  };
  for (const pack of activePacks) {
    availableWeeks[pack.subjectId].push(pack.weekNumber);
  }
  const stats: Record<SubjectId, SubjectProgressStats> = {
    mathematics: emptyStats(),
    physics: emptyStats(),
    chemistry: emptyStats(),
    english: emptyStats(),
  };
  for (const subjectId of SUBJECT_IDS) {
    const subjectPacks = activePacks
      .filter((pack) => pack.subjectId === subjectId)
      .sort((left, right) => left.weekNumber - right.weekNumber);
    let completedWeeks = 0;
    let completedLessonCount = 0;
    let totalLessons = 0;
    let passedQuizzes = 0;

    for (const pack of subjectPacks) {
      const lessonIndex = await getPackLessonIndex(pack.packId, pack.version);
      totalLessons += lessonIndex.length;
      const completed = lessonIndex.filter((lesson) =>
        completedLessonKeys.has(
          `${pack.packId}@${pack.version}:${lesson.id}`,
        ),
      );
      completedLessonCount += completed.length;

      const weeklyQuiz = progress.subjects[subjectId].quizzes[
        getQuizProgressId(pack.packId, pack.version, "weekly")
      ];
      if (weeklyQuiz?.passed) {
        passedQuizzes += 1;
      }

      if (
        pack.weekNumber === completedWeeks + 1 &&
        lessonIndex.length > 0 &&
        completed.length === lessonIndex.length &&
        (!pack.requiredQuiz || weeklyQuiz?.passed === true)
      ) {
        completedWeeks += 1;
      }
    }

    stats[subjectId] = {
      completedWeeks,
      currentWeek: Math.min(completedWeeks + 1, TOTAL_WEEKS),
      completedLessons: completedLessonCount,
      passedQuizzes,
      totalLessons,
    };
  }

  return {
    progress,
    stats,
    completedLessonKeys: completedLessons.map((row) => ({
      subjectId: row.subject_id,
      packId: row.pack_id,
      packVersion: row.pack_version,
      lessonId: row.lesson_id,
    })),
    availableWeeks,
  };
}

export function getWeekStatusFromSnapshot(
  snapshot: ProgressSnapshot,
  subjectId: SubjectId,
  weekNumber: number,
): WeekStatus {
  if (!snapshot.availableWeeks[subjectId].includes(weekNumber)) {
    return "locked";
  }
  const completedWeeks = snapshot.stats[subjectId].completedWeeks;
  if (weekNumber <= completedWeeks) {
    return "completed";
  }
  if (weekNumber === completedWeeks + 1) {
    return "current";
  }
  return "locked";
}

export async function completeActiveLesson(
  subjectId: SubjectId,
  lessonId: string,
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    const lesson = await transaction.getFirstAsync<{
      pack_id: string;
      pack_version: number;
    }>(
      `SELECT l.pack_id, l.pack_version
        FROM pack_lessons l
        JOIN study_packs p
          ON p.pack_id = l.pack_id AND p.version = l.pack_version
        WHERE p.subject_id = ? AND p.is_active = 1 AND l.lesson_id = ?
        LIMIT 1`,
      [subjectId, lessonId],
    );
    if (!lesson) {
      throw new Error("This lesson is not available in the active study pack.");
    }

    await transaction.runAsync(
      `INSERT INTO lesson_progress (
        subject_id, pack_id, pack_version, lesson_id, completed_at
      ) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(subject_id, pack_id, pack_version, lesson_id)
      DO UPDATE SET completed_at = COALESCE(
        lesson_progress.completed_at, excluded.completed_at
      )`,
      [
        subjectId,
        lesson.pack_id,
        lesson.pack_version,
        lessonId,
        new Date().toISOString(),
      ],
    );
    return true;
  });
}

export async function isActiveLessonBookmarked(
  subjectId: SubjectId,
  lessonId: string,
): Promise<boolean> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ found: number }>(
    `SELECT 1 AS found FROM bookmarks b
      JOIN study_packs p
        ON p.pack_id = b.pack_id AND p.version = b.pack_version
      WHERE b.subject_id = ? AND b.lesson_id = ? AND p.is_active = 1
      LIMIT 1`,
    [subjectId, lessonId],
  );
  return row !== null;
}

export async function setLessonBookmarked(
  subjectId: SubjectId,
  packId: string,
  version: number,
  lessonId: string,
  bookmarked: boolean,
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    if (bookmarked) {
      await transaction.runAsync(
        `INSERT OR IGNORE INTO bookmarks (
          subject_id, pack_id, pack_version, lesson_id, created_at
        ) VALUES (?, ?, ?, ?, ?)`,
        [subjectId, packId, version, lessonId, new Date().toISOString()],
      );
    } else {
      await transaction.runAsync(
        `DELETE FROM bookmarks
          WHERE subject_id = ? AND pack_id = ? AND pack_version = ?
            AND lesson_id = ?`,
        [subjectId, packId, version, lessonId],
      );
    }
    return true;
  });
}
