import { File } from "expo-file-system";

import {
  getActivePackRecord,
  type PackRecord,
} from "@/database/repositories/packRepository";
import { getBundledPack } from "@/content/registry/packRegistry";
import { validateStudyPack } from "@/content/validation/validateStudyPack";
import type { StudyPack } from "@/content/types/studyPack";
import type { SubjectId } from "@/types/subject";

const MAX_PACK_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_CACHED_PACKS = 4;
const contentCache = new Map<string, StudyPack>();

function cacheKey(record: Pick<PackRecord, "packId" | "version">) {
  return `${record.packId}@${record.version}`;
}

function rememberPack(key: string, pack: StudyPack) {
  contentCache.delete(key);
  contentCache.set(key, pack);
  while (contentCache.size > MAX_CACHED_PACKS) {
    const oldestKey = contentCache.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    contentCache.delete(oldestKey);
  }
}

function assertMatchesRecord(pack: StudyPack, record: PackRecord) {
  if (
    pack.packId !== record.packId ||
    pack.version !== record.version ||
    pack.subjectId !== record.subjectId ||
    pack.weekNumber !== record.weekNumber
  ) {
    throw new Error(
      `Study pack content does not match installed record ${record.packId}@${record.version}.`,
    );
  }
}

export async function loadStudyPack(record: PackRecord): Promise<StudyPack> {
  const key = cacheKey(record);
  const cached = contentCache.get(key);
  if (cached) {
    contentCache.delete(key);
    contentCache.set(key, cached);
    return cached;
  }

  let rawContent: unknown;
  if (record.source === "bundled") {
    const entry = getBundledPack(record.packId, record.version);
    if (!entry) {
      throw new Error(
        `Bundled study pack ${record.packId}@${record.version} is not registered.`,
      );
    }
    rawContent = await entry.load();
  } else {
    const file = new File(record.storagePath);
    const size = file.size;
    if (size === null || size > MAX_PACK_SIZE_BYTES) {
      throw new Error(
        `Study pack ${record.packId}@${record.version} exceeds the supported file size.`,
      );
    }
    const source = await file.text();
    if (new TextEncoder().encode(source).byteLength > MAX_PACK_SIZE_BYTES) {
      throw new Error(
        `Study pack ${record.packId}@${record.version} exceeds the supported file size.`,
      );
    }
    rawContent = JSON.parse(source) as unknown;
  }

  const pack = validateStudyPack(rawContent);
  assertMatchesRecord(pack, record);
  rememberPack(key, pack);
  return pack;
}

export async function getActiveStudyPack(
  subjectId: SubjectId,
  weekNumber: number,
): Promise<StudyPack | null> {
  const record = await getActivePackRecord(subjectId, weekNumber);
  return record ? loadStudyPack(record) : null;
}
