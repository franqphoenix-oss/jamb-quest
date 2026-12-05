import { Directory, File, Paths } from "expo-file-system";

import {
  getPackRecord,
  getLatestPackVersion,
  installImportedPack,
} from "@/database/repositories/packRepository";

import { validateStudyPack } from "@/content/validation/validateStudyPack";
import type { StudyPack } from "@/content/types/studyPack";

const MAX_PACK_SIZE_BYTES = 5 * 1024 * 1024;
const IMPORT_DIRECTORY_NAME = "study-packs";

export type StudyPackImportResult =
  | { status: "cancelled" }
  | { status: "duplicate"; pack: StudyPack }
  | { status: "installed"; packId: string; version: number };

async function pickAndValidatePack(): Promise<{
  rawContent: string;
  pack: StudyPack;
} | null> {
  const selection = await File.pickFileAsync({
    mimeTypes: ["application/json"],
    multipleFiles: false,
  });

  if (selection.canceled) {
    return null;
  }

  const sourceFile = selection.result;

  if (sourceFile.size > MAX_PACK_SIZE_BYTES) {
    throw new Error("Study pack files must be 5 MB or smaller.");
  }

  const rawContent = await sourceFile.text();

  if (new TextEncoder().encode(rawContent).byteLength > MAX_PACK_SIZE_BYTES) {
    throw new Error("Study pack files must be 5 MB or smaller.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  const pack = validateStudyPack(parsed);

  return { rawContent, pack };
}

export async function importStudyPack(): Promise<StudyPackImportResult> {
  const selectedPack = await pickAndValidatePack();

  if (!selectedPack) {
    return { status: "cancelled" };
  }

  const { rawContent, pack } = selectedPack;

  // Prevent importing the exact same pack version twice.
  const existingPack = await getPackRecord(pack.packId, pack.version);

  if (existingPack) {
    return { status: "duplicate", pack };
  }

  // Prevent replacing a newer installed version with an older one.
  const latestVersion = await getLatestPackVersion(pack.packId);

  if (latestVersion !== null && pack.version < latestVersion) {
    throw new Error(
      `Pack ${pack.packId} version ${pack.version} is older than installed version ${latestVersion}.`,
    );
  }

  const directory = new Directory(Paths.document, IMPORT_DIRECTORY_NAME);

  if (!directory.exists) {
    directory.create({
      idempotent: true,
      intermediates: true,
    });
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
        console.error(
          "Unable to clean up failed study-pack import:",
          cleanupError,
        );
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
