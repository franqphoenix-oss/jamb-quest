import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";

import {
  getPackRecord,
  getLatestPackVersion,
  installImportedPack,
  recordImportResult,
} from "@/database/repositories/packRepository";
import { validateStudyPack } from "@/content/validation/validateStudyPack";
import type { StudyPack } from "@/content/types/studyPack";

const MAX_PACK_SIZE_BYTES = 5 * 1024 * 1024;
const IMPORT_DIRECTORY_NAME = "study-packs";

export type StudyPackImportResult =
  | { status: "cancelled" }
  | { status: "duplicate"; pack: StudyPack }
  | { status: "installed"; packId: string; version: number };

async function copyAndValidatePack(
  asset: DocumentPicker.DocumentPickerAsset,
): Promise<{ rawContent: string; pack: StudyPack }> {
  if (asset.size !== undefined && asset.size > MAX_PACK_SIZE_BYTES) {
    throw new Error("Study pack files must be 5 MB or smaller.");
  }

  const sourceFile = new File(asset.uri);
  const cacheCopy = new File(
    Paths.cache,
    `study-pack-import-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.json`,
  );

  try {
    await sourceFile.copy(cacheCopy);
    const size = asset.size ?? cacheCopy.size;
    if (size === null || size === undefined || size > MAX_PACK_SIZE_BYTES) {
      throw new Error("Study pack files must be 5 MB or smaller.");
    }

    const rawContent = await cacheCopy.text();
    if (new TextEncoder().encode(rawContent).byteLength > MAX_PACK_SIZE_BYTES) {
      throw new Error("Study pack files must be 5 MB or smaller.");
    }

    const parsed: unknown = JSON.parse(rawContent);
    return { rawContent, pack: validateStudyPack(parsed) };
  } finally {
    if (cacheCopy.exists) {
      cacheCopy.delete();
    }
  }
}

export async function importStudyPack(): Promise<StudyPackImportResult> {
  const selection = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (selection.canceled) {
    return { status: "cancelled" };
  }

  const asset = selection.assets[0];
  if (!asset) {
    throw new Error("No study pack file was selected.");
  }

  const { rawContent, pack } = await copyAndValidatePack(asset);
  const existing = await getPackRecord(pack.packId, pack.version);
  if (existing) {
    await recordImportResult(
      pack.packId,
      pack.version,
      "duplicate",
      "The same pack ID and version are already installed.",
    );
    return { status: "duplicate", pack };
  }

  const latestVersion = await getLatestPackVersion(pack.packId);
  if (latestVersion !== null && pack.version < latestVersion) {
    throw new Error(
      `Pack ${pack.packId} version ${pack.version} is older than installed version ${latestVersion}.`,
    );
  }

  const directory = new Directory(Paths.document, IMPORT_DIRECTORY_NAME);
  if (!directory.exists) {
    directory.create({ idempotent: true, intermediates: true });
  }

  const storedFile = new File(
    directory,
    `${pack.packId}-v${pack.version}.json`,
  );
  if (storedFile.exists) {
    storedFile.delete();
  }

  storedFile.create();
  try {
    await storedFile.write(rawContent);
    await installImportedPack(pack, storedFile.uri);
  } catch (error) {
    if (storedFile.exists) {
      try {
        storedFile.delete();
      } catch (cleanupError) {
        console.error("Unable to clean up failed study-pack import:", cleanupError);
      }
    }
    throw error;
  }

  return {
    status: "installed",
    packId: pack.packId,
    version: pack.version,
  };
}
