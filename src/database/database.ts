import { Platform } from "react-native";
import {
  openDatabaseAsync,
  type SQLiteDatabase,
} from "expo-sqlite";

import { databaseMigrations } from "@/database/schema";

const DATABASE_NAME = "jamb-quest.db";

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function applyMigrations(database: SQLiteDatabase) {
  await database.execAsync("PRAGMA foreign_keys = ON;");
  await database.execAsync("PRAGMA journal_mode = WAL;");

  const migrate = async (transaction: SQLiteDatabase) => {
    await transaction.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY NOT NULL,
        applied_at TEXT NOT NULL
      );
    `);

    const current = await transaction.getFirstAsync<{ version: number }>(
      "SELECT COALESCE(MAX(version), 0) AS version FROM schema_migrations",
    );
    let version = current?.version ?? 0;

    for (const migration of databaseMigrations) {
      if (migration.version <= version) {
        continue;
      }

      await transaction.execAsync(migration.sql);
      await transaction.runAsync(
        "INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)",
        [migration.version, new Date().toISOString()],
      );
      version = migration.version;
    }
  };

  if (Platform.OS === "web") {
    await database.withTransactionAsync(() => migrate(database));
  } else {
    await database.withExclusiveTransactionAsync((transaction) =>
      migrate(transaction),
    );
  }
}

async function openAndMigrateDatabase() {
  const database = await openDatabaseAsync(DATABASE_NAME);
  try {
    await applyMigrations(database);
    return database;
  } catch (error) {
    await database.closeAsync();
    throw error;
  }
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (databasePromise === null) {
    databasePromise = openAndMigrateDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function withWriteTransaction<T>(
  operation: (transaction: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  const database = await getDatabase();
  let outcome: { value: T } | undefined;

  if (Platform.OS === "web") {
    await database.withTransactionAsync(async () => {
      outcome = { value: await operation(database) };
    });
  } else {
    await database.withExclusiveTransactionAsync(async (transaction) => {
      outcome = { value: await operation(transaction) };
    });
  }

  if (outcome === undefined) {
    throw new Error("Database transaction did not return a result.");
  }
  return outcome.value;
}
