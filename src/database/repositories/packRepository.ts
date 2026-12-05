import type { SQLiteDatabase } from "expo-sqlite";

import type { SubjectId } from "@/types/subject";
import { getDatabase, withWriteTransaction } from "@/database/database";
import type { StudyPack } from "@/content/types/studyPack";
import type { BundledPackManifestEntry } from "@/content/registry/packRegistry";

export type PackSource = "bundled" | "imported";

export interface PackRecord {
  packId: string;
  subjectId: SubjectId;
  weekNumber: number;
  version: number;
  title: string;
  description: string;
  storagePath: string;
  source: PackSource;
  requiredQuiz: boolean;
  lessonCount: number;
  questionCount: number;
  isActive: boolean;
  installedAt: string;
}

interface PackRow {
  pack_id: string;
  subject_id: SubjectId;
  week_number: number;
  version: number;
  title: string;
  description: string;
  storage_path: string;
  source: PackSource;
  required_quiz: number;
  lesson_count: number;
  question_count: number;
  is_active: number;
  installed_at: string;
}

interface PackDefinition {
  packId: string;
  subjectId: SubjectId;
  weekNumber: number;
  version: number;
  title: string;
  description: string;
  storagePath: string;
  source: PackSource;
  requiredQuiz: boolean;
  lessons: Array<{
    id: string;
    title: string;
    topicId: string;
  }>;
  questionCount: number;
}

function mapPackRow(row: PackRow): PackRecord {
  return {
    packId: row.pack_id,
    subjectId: row.subject_id,
    weekNumber: row.week_number,
    version: row.version,
    title: row.title,
    description: row.description,
    storagePath: row.storage_path,
    source: row.source,
    requiredQuiz: row.required_quiz === 1,
    lessonCount: row.lesson_count,
    questionCount: row.question_count,
    isActive: row.is_active === 1,
    installedAt: row.installed_at,
  };
}

function packRowColumns() {
  return `
    pack_id, subject_id, week_number, version, title, description,
    storage_path, source, required_quiz, lesson_count, question_count,
    is_active, installed_at
  `;
}

async function insertPack(
  transaction: SQLiteDatabase,
  definition: PackDefinition,
  shouldActivate: boolean,
) {
  const installedAt = new Date().toISOString();
  await transaction.runAsync(
    `INSERT INTO study_packs (
      pack_id, subject_id, week_number, version, title, description,
      storage_path, source, required_quiz, lesson_count, question_count,
      is_active, installed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      definition.packId,
      definition.subjectId,
      definition.weekNumber,
      definition.version,
      definition.title,
      definition.description,
      definition.storagePath,
      definition.source,
      definition.requiredQuiz ? 1 : 0,
      definition.lessons.length,
      definition.questionCount,
      shouldActivate ? 1 : 0,
      installedAt,
    ],
  );

  for (let index = 0; index < definition.lessons.length; index += 1) {
    const lesson = definition.lessons[index];
    await transaction.runAsync(
      `INSERT INTO pack_lessons (
        pack_id, pack_version, lesson_id, lesson_title, topic_id, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        definition.packId,
        definition.version,
        lesson.id,
        lesson.title,
        lesson.topicId,
        index,
      ],
    );
  }
}

async function ensureVersionNotDowngraded(
  transaction: SQLiteDatabase,
  definition: PackDefinition,
) {
  const highest = await transaction.getFirstAsync<{ version: number }>(
    "SELECT MAX(version) AS version FROM study_packs WHERE pack_id = ?",
    [definition.packId],
  );
  if (
    highest?.version !== null &&
    highest?.version !== undefined &&
    definition.version < highest.version
  ) {
    throw new Error(
      `Pack ${definition.packId} version ${definition.version} is older than installed version ${highest.version}.`,
    );
  }
}

async function activePackExists(
  transaction: SQLiteDatabase,
  subjectId: SubjectId,
  weekNumber: number,
) {
  const active = await transaction.getFirstAsync<{ pack_id: string }>(
    `SELECT pack_id FROM study_packs
      WHERE subject_id = ? AND week_number = ? AND is_active = 1`,
    [subjectId, weekNumber],
  );
  return active !== null;
}

async function insertDefinition(
  transaction: SQLiteDatabase,
  definition: PackDefinition,
) {
  const duplicate = await transaction.getFirstAsync<{ pack_id: string }>(
    "SELECT pack_id FROM study_packs WHERE pack_id = ? AND version = ?",
    [definition.packId, definition.version],
  );
  if (duplicate) {
    throw new Error(
      `Pack ${definition.packId} version ${definition.version} is already installed.`,
    );
  }

  await ensureVersionNotDowngraded(transaction, definition);
  const active = await activePackExists(
    transaction,
    definition.subjectId,
    definition.weekNumber,
  );
  await insertPack(transaction, definition, !active);
}

function definitionFromStudyPack(
  pack: StudyPack,
  storagePath: string,
  source: PackSource,
): PackDefinition {
  return {
    packId: pack.packId,
    subjectId: pack.subjectId,
    weekNumber: pack.weekNumber,
    version: pack.version,
    title: pack.title,
    description: pack.description,
    storagePath,
    source,
    requiredQuiz: pack.requiredQuiz,
    lessons: pack.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      topicId: lesson.topicId,
    })),
    questionCount: pack.questions.length,
  };
}

function definitionFromManifest(
  entry: BundledPackManifestEntry,
): PackDefinition {
  return {
    packId: entry.packId,
    subjectId: entry.subjectId,
    weekNumber: entry.weekNumber,
    version: entry.version,
    title: entry.title,
    description: entry.description,
    storagePath: entry.packId,
    source: "bundled",
    requiredQuiz: entry.requiredQuiz,
    lessons: entry.lessonIndex,
    questionCount: entry.questionCount,
  };
}

export async function registerBundledPacks(
  entries: BundledPackManifestEntry[],
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    for (const entry of entries) {
      const definition = definitionFromManifest(entry);
      const existing = await transaction.getFirstAsync<PackRow>(
        `SELECT ${packRowColumns()} FROM study_packs
          WHERE pack_id = ? AND version = ?`,
        [definition.packId, definition.version],
      );
      if (existing) {
        if (existing.source !== "bundled") {
          throw new Error(
            `Bundled pack ${definition.packId} conflicts with an installed import.`,
          );
        }
        continue;
      }

      await ensureVersionNotDowngraded(transaction, definition);
      const active = await activePackExists(
        transaction,
        definition.subjectId,
        definition.weekNumber,
      );
      await insertPack(transaction, definition, !active);
    }
  });
}

export async function installImportedPack(
  pack: StudyPack,
  storagePath: string,
): Promise<PackRecord> {
  const definition = definitionFromStudyPack(pack, storagePath, "imported");

  return withWriteTransaction(async (transaction) => {
    await insertDefinition(transaction, definition);
    await transaction.runAsync(
      `INSERT INTO import_history (
        import_id, pack_id, pack_version, result, detail, created_at
      ) VALUES (?, ?, ?, 'installed', NULL, ?)`,
      [
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        definition.packId,
        definition.version,
        new Date().toISOString(),
      ],
    );
    const row = await transaction.getFirstAsync<PackRow>(
      `SELECT ${packRowColumns()} FROM study_packs
        WHERE pack_id = ? AND version = ?`,
      [definition.packId, definition.version],
    );
    if (!row) {
      throw new Error("Installed study pack could not be read back.");
    }
    return mapPackRow(row);
  });
}

export interface ImportedPackBatchResult {
  installed: PackRecord[];
  duplicates: Array<{
    packId: string;
    version: number;
  }>;
}

export async function installImportedPacks(
  entries: Array<{
    pack: StudyPack;
    storagePath: string;
  }>,
): Promise<ImportedPackBatchResult> {
  if (entries.length === 0) {
    throw new Error("No new study packs were provided for installation.");
  }

  return withWriteTransaction(async (transaction) => {
    const installed: PackRecord[] = [];
    const duplicates: ImportedPackBatchResult["duplicates"] = [];

    for (const entry of entries) {
      const definition = definitionFromStudyPack(
        entry.pack,
        entry.storagePath,
        "imported",
      );

      const existing = await transaction.getFirstAsync<PackRow>(
        `SELECT ${packRowColumns()} FROM study_packs
          WHERE pack_id = ? AND version = ?`,
        [definition.packId, definition.version],
      );

      if (existing) {
        duplicates.push({
          packId: definition.packId,
          version: definition.version,
        });
        continue;
      }

      await ensureVersionNotDowngraded(transaction, definition);

      const active = await activePackExists(
        transaction,
        definition.subjectId,
        definition.weekNumber,
      );

      await insertPack(transaction, definition, !active);

      await transaction.runAsync(
        `INSERT INTO import_history (
          import_id, pack_id, pack_version, result, detail, created_at
        ) VALUES (?, ?, ?, 'installed', NULL, ?)`,
        [
          `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          definition.packId,
          definition.version,
          new Date().toISOString(),
        ],
      );

      const row = await transaction.getFirstAsync<PackRow>(
        `SELECT ${packRowColumns()} FROM study_packs
          WHERE pack_id = ? AND version = ?`,
        [definition.packId, definition.version],
      );

      if (!row) {
        throw new Error(
          `Pack ${definition.packId} could not be read after installation.`,
        );
      }

      installed.push(mapPackRow(row));
    }

    return { installed, duplicates };
  });
}

export async function getInstalledPacks(): Promise<PackRecord[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<PackRow>(
    `SELECT ${packRowColumns()} FROM study_packs
      ORDER BY subject_id, week_number, version DESC`,
  );
  return rows.map(mapPackRow);
}

export async function getPackRecord(
  packId: string,
  version: number,
): Promise<PackRecord | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<PackRow>(
    `SELECT ${packRowColumns()} FROM study_packs
      WHERE pack_id = ? AND version = ?`,
    [packId, version],
  );
  return row ? mapPackRow(row) : null;
}

export async function getLatestPackVersion(
  packId: string,
): Promise<number | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ version: number | null }>(
    "SELECT MAX(version) AS version FROM study_packs WHERE pack_id = ?",
    [packId],
  );
  return row?.version ?? null;
}

export async function getActivePackRecord(
  subjectId: SubjectId,
  weekNumber: number,
): Promise<PackRecord | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<PackRow>(
    `SELECT ${packRowColumns()} FROM study_packs
      WHERE subject_id = ? AND week_number = ? AND is_active = 1`,
    [subjectId, weekNumber],
  );
  return row ? mapPackRow(row) : null;
}

export async function activatePackVersion(
  packId: string,
  version: number,
): Promise<PackRecord> {
  return withWriteTransaction(async (transaction) => {
    const target = await transaction.getFirstAsync<PackRow>(
      `SELECT ${packRowColumns()} FROM study_packs
        WHERE pack_id = ? AND version = ?`,
      [packId, version],
    );
    if (!target) {
      throw new Error(
        `Study pack ${packId} version ${version} is not installed.`,
      );
    }

    await transaction.runAsync(
      `UPDATE study_packs SET is_active = 0
        WHERE subject_id = ? AND week_number = ? AND is_active = 1`,
      [target.subject_id, target.week_number],
    );
    await transaction.runAsync(
      "UPDATE study_packs SET is_active = 1 WHERE pack_id = ? AND version = ?",
      [packId, version],
    );

    const activated = await transaction.getFirstAsync<PackRow>(
      `SELECT ${packRowColumns()} FROM study_packs
        WHERE pack_id = ? AND version = ?`,
      [packId, version],
    );
    if (!activated) {
      throw new Error("Activated study pack could not be read back.");
    }
    return mapPackRow(activated);
  });
}

export async function removeImportedPack(
  packId: string,
  version: number,
): Promise<PackRecord> {
  return withWriteTransaction(async (transaction) => {
    const target = await transaction.getFirstAsync<PackRow>(
      `SELECT ${packRowColumns()} FROM study_packs
        WHERE pack_id = ? AND version = ?`,
      [packId, version],
    );
    if (!target) {
      throw new Error(
        `Study pack ${packId} version ${version} is not installed.`,
      );
    }
    if (target.source !== "imported") {
      throw new Error("Bundled study packs cannot be removed.");
    }
    if (target.is_active === 1) {
      throw new Error("Deactivate the study pack before removing it.");
    }

    await transaction.runAsync(
      "DELETE FROM study_packs WHERE pack_id = ? AND version = ?",
      [packId, version],
    );
    return mapPackRow(target);
  });
}

export async function recordImportResult(
  packId: string,
  version: number,
  result: "installed" | "duplicate" | "rejected",
  detail: string | null,
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    await transaction.runAsync(
      `INSERT INTO import_history (
        import_id, pack_id, pack_version, result, detail, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        packId,
        version,
        result,
        detail,
        new Date().toISOString(),
      ],
    );
    return true;
  });
}

export async function getPackLessonIndex(
  packId: string,
  version: number,
): Promise<
  Array<{ id: string; title: string; topicId: string; sortOrder: number }>
> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{
    lesson_id: string;
    lesson_title: string;
    topic_id: string;
    sort_order: number;
  }>(
    `SELECT lesson_id, lesson_title, topic_id, sort_order
      FROM pack_lessons
      WHERE pack_id = ? AND pack_version = ?
      ORDER BY sort_order`,
    [packId, version],
  );
  return rows.map((row) => ({
    id: row.lesson_id,
    title: row.lesson_title,
    topicId: row.topic_id,
    sortOrder: row.sort_order,
  }));
}
