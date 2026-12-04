import AsyncStorage from "@react-native-async-storage/async-storage";

import { getQuizForWeek } from "@/data/quizRegistry";
import { PROGRESS_STORAGE_KEY } from "@/data/progress";
import { normalizeStoredProgress } from "@/data/legacyProgress";
import { withWriteTransaction } from "@/database/database";
import type { ProgressData } from "@/types/progress";
import type { SubjectId } from "@/types/subject";

const MIGRATION_ID = "async-storage-progress-v1";
const SUBJECT_IDS: SubjectId[] = [
  "mathematics",
  "physics",
  "chemistry",
  "english",
];

export async function migrateLegacyProgress(): Promise<void> {
  const rawProgress = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
  let progress: ProgressData | null = null;
  if (rawProgress !== null) {
    const parsed: unknown = JSON.parse(rawProgress);
    progress = normalizeStoredProgress(parsed);
  }

  await withWriteTransaction(async (transaction) => {
    const completed = await transaction.getFirstAsync<{ migration_id: string }>(
      "SELECT migration_id FROM app_migrations WHERE migration_id = ?",
      [MIGRATION_ID],
    );
    if (completed) {
      return true;
    }

    if (progress) {
      for (const subjectId of SUBJECT_IDS) {
        for (const lessonId of progress.subjects[subjectId].completedLessons) {
          const lesson = await transaction.getFirstAsync<{
            pack_id: string;
            pack_version: number;
          }>(
            `SELECT p.pack_id, p.version AS pack_version
              FROM pack_lessons l
              JOIN study_packs p
                ON p.pack_id = l.pack_id AND p.version = l.pack_version
              WHERE p.subject_id = ? AND l.lesson_id = ?
              ORDER BY p.is_active DESC, p.version DESC
              LIMIT 1`,
            [subjectId, lessonId],
          );
          if (!lesson) {
            continue;
          }
          await transaction.runAsync(
            `INSERT OR IGNORE INTO lesson_progress (
              subject_id, pack_id, pack_version, lesson_id, completed_at
            ) VALUES (?, ?, ?, ?, NULL)`,
            [subjectId, lesson.pack_id, lesson.pack_version, lessonId],
          );
        }

        for (let weekNumber = 1; weekNumber <= 16; weekNumber += 1) {
          const quiz = getQuizForWeek(subjectId, weekNumber);
          if (!quiz) {
            continue;
          }
          const oldSummary = progress.subjects[subjectId].quizzes[quiz.id];
          if (!oldSummary) {
            continue;
          }
          const pack = await transaction.getFirstAsync<{
            pack_id: string;
            version: number;
          }>(
            `SELECT pack_id, version FROM study_packs
              WHERE subject_id = ? AND week_number = ? AND is_active = 1`,
            [subjectId, weekNumber],
          );
          if (!pack) {
            continue;
          }
          await transaction.runAsync(
            `INSERT OR IGNORE INTO quiz_progress (
              subject_id, pack_id, pack_version, quiz_type, attempt_count,
              latest_score, best_score, total_questions, passed
            ) VALUES (?, ?, ?, 'weekly', ?, ?, ?, ?, ?)`,
            [
              subjectId,
              pack.pack_id,
              pack.version,
              oldSummary.attempts,
              oldSummary.latestScore,
              oldSummary.bestScore,
              quiz.questions.length,
              oldSummary.passed ? 1 : 0,
            ],
          );
        }
      }
    }

    await transaction.runAsync(
      "INSERT INTO app_migrations (migration_id, completed_at) VALUES (?, ?)",
      [MIGRATION_ID, new Date().toISOString()],
    );
    return true;
  });
}
