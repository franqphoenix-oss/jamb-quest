import { Directory, File, Paths } from "expo-file-system";

import {
  getPackRecord,
  getLatestPackVersion,
  installImportedPacks,
} from "@/database/repositories/packRepository";

import {
  validateStudyPack,
  validateStudyPackCollection,
} from "@/content/validation/validateStudyPack";

import type { StudyPack } from "@/content/types/studyPack";

const MAX_PACK_SIZE_BYTES = 5 * 1024 * 1024;
const IMPORT_DIRECTORY_NAME = "study-packs";

export type StudyPackImportResult =
  | { status: "cancelled" }
  | { status: "duplicate"; pack: StudyPack }
  | { status: "installed"; packId: string; version: number }
  | {
      status: "collection-installed";
      installedCount: number;
      duplicateCount: number;
    };

interface SelectedPacks {
  packs: StudyPack[];
  isCollection: boolean;
}

async function pickAndValidatePacks(): Promise<SelectedPacks | null> {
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

  const isCollection =
    typeof parsed === "object" &&
    parsed !== null &&
    !Array.isArray(parsed) &&
    "packs" in parsed;

  const packs = isCollection
    ? validateStudyPackCollection(parsed)
    : [validateStudyPack(parsed)];

  return { packs, isCollection };
}

function removeStoredFiles(files: File[]) {
  for (const file of files) {
    if (!file.exists) {
      continue;
    }

    try {
      file.delete();
    } catch (error) {
      console.error("Unable to clean up study-pack file:", error);
    }
  }
}

export async function importStudyPack(): Promise<StudyPackImportResult> {
  const selected = await pickAndValidatePacks();

  if (!selected) {
    return { status: "cancelled" };
  }

  const { packs, isCollection } = selected;

  const duplicates: StudyPack[] = [];
  const packsToInstall: StudyPack[] = [];

  // Check every pack before writing files or installing anything.
  for (const pack of packs) {
    const existing = await getPackRecord(pack.packId, pack.version);

    if (existing) {
      duplicates.push(pack);
      continue;
    }

    const latestVersion = await getLatestPackVersion(pack.packId);

    if (latestVersion !== null && pack.version < latestVersion) {
      throw new Error(
        `Pack ${pack.packId} version ${pack.version} is older than installed version ${latestVersion}.`,
      );
    }

    packsToInstall.push(pack);
  }

  if (!isCollection && duplicates.length > 0) {
    return {
      status: "duplicate",
      pack: duplicates[0],
    };
  }

  if (packsToInstall.length === 0) {
    return {
      status: "collection-installed",
      installedCount: 0,
      duplicateCount: duplicates.length,
    };
  }

  const directory = new Directory(Paths.document, IMPORT_DIRECTORY_NAME);

  if (!directory.exists) {
    directory.create({
      idempotent: true,
      intermediates: true,
    });
  }

  const createdFiles: File[] = [];
  const entries: Array<{
    pack: StudyPack;
    storagePath: string;
    file: File;
  }> = [];

  try {
    for (let index = 0; index < packsToInstall.length; index += 1) {
      const pack = packsToInstall[index];

      // Unique filenames prevent accidental overwriting of existing pack files.
      const storedFile = new File(
        directory,
        `${pack.packId}-v${pack.version}-${Date.now()}-${index}.json`,
      );

      storedFile.create();
      createdFiles.push(storedFile);

      await storedFile.write(JSON.stringify(pack));

      entries.push({
        pack,
        storagePath: storedFile.uri,
        file: storedFile,
      });
    }

    const result = await installImportedPacks(
      entries.map(({ pack, storagePath }) => ({
        pack,
        storagePath,
      })),
    );

    // A duplicate discovered inside the transaction may have been added
    // after the initial preflight check. Its newly-created file is unnecessary.
    const duplicateKeys = new Set(
      result.duplicates.map((item) => `${item.packId}@${item.version}`),
    );

    removeStoredFiles(
      entries
        .filter(({ pack }) =>
          duplicateKeys.has(`${pack.packId}@${pack.version}`),
        )
        .map(({ file }) => file),
    );

    if (!isCollection) {
      const installed = result.installed[0];

      if (!installed) {
        return {
          status: "duplicate",
          pack: packsToInstall[0],
        };
      }

      return {
        status: "installed",
        packId: installed.packId,
        version: installed.version,
      };
    }

    return {
      status: "collection-installed",
      installedCount: result.installed.length,
      duplicateCount: duplicates.length + result.duplicates.length,
    };
  } catch (error) {
    removeStoredFiles(createdFiles);
    throw error;
  }
}
