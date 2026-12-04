export interface DatabaseMigration {
  version: number;
  sql: string;
}

export const databaseMigrations: DatabaseMigration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE app_migrations (
        migration_id TEXT PRIMARY KEY NOT NULL,
        completed_at TEXT NOT NULL
      );

      CREATE TABLE study_packs (
        pack_id TEXT NOT NULL,
        subject_id TEXT NOT NULL CHECK (
          subject_id IN ('mathematics', 'physics', 'chemistry', 'english')
        ),
        week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 16),
        version INTEGER NOT NULL CHECK (version > 0),
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        storage_path TEXT NOT NULL,
        source TEXT NOT NULL CHECK (source IN ('bundled', 'imported')),
        required_quiz INTEGER NOT NULL CHECK (required_quiz IN (0, 1)),
        lesson_count INTEGER NOT NULL CHECK (lesson_count > 0),
        question_count INTEGER NOT NULL CHECK (question_count >= 0),
        is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
        installed_at TEXT NOT NULL,
        PRIMARY KEY (pack_id, version)
      );

      CREATE UNIQUE INDEX one_active_pack_per_week
        ON study_packs(subject_id, week_number)
        WHERE is_active = 1;
      CREATE INDEX packs_by_subject_week
        ON study_packs(subject_id, week_number, version);

      CREATE TABLE pack_lessons (
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        lesson_id TEXT NOT NULL,
        lesson_title TEXT NOT NULL,
        topic_id TEXT NOT NULL,
        sort_order INTEGER NOT NULL,
        PRIMARY KEY (pack_id, pack_version, lesson_id),
        FOREIGN KEY (pack_id, pack_version)
          REFERENCES study_packs(pack_id, version) ON DELETE CASCADE
      );

      CREATE TABLE lesson_progress (
        subject_id TEXT NOT NULL,
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        lesson_id TEXT NOT NULL,
        completed_at TEXT,
        PRIMARY KEY (subject_id, pack_id, pack_version, lesson_id),
        FOREIGN KEY (pack_id, pack_version, lesson_id)
          REFERENCES pack_lessons(pack_id, pack_version, lesson_id)
          ON DELETE RESTRICT
      );
      CREATE INDEX lesson_progress_by_subject
        ON lesson_progress(subject_id, pack_id, pack_version);

      CREATE TABLE bookmarks (
        subject_id TEXT NOT NULL,
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        lesson_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (subject_id, pack_id, pack_version, lesson_id),
        FOREIGN KEY (pack_id, pack_version, lesson_id)
          REFERENCES pack_lessons(pack_id, pack_version, lesson_id)
          ON DELETE RESTRICT
      );

      CREATE TABLE quiz_attempts (
        attempt_id TEXT PRIMARY KEY NOT NULL,
        subject_id TEXT NOT NULL CHECK (
          subject_id IN ('mathematics', 'physics', 'chemistry', 'english')
        ),
        pack_id TEXT,
        pack_version INTEGER,
        week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 16),
        quiz_type TEXT NOT NULL CHECK (
          quiz_type IN ('weekly', 'topic', 'difficulty', 'revision')
        ),
        score INTEGER NOT NULL CHECK (score >= 0),
        total_questions INTEGER NOT NULL CHECK (total_questions > 0),
        percentage REAL NOT NULL CHECK (percentage BETWEEN 0 AND 100),
        passed INTEGER NOT NULL CHECK (passed IN (0, 1)),
        started_at TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
        CHECK (
          (pack_id IS NULL AND pack_version IS NULL) OR
          (pack_id IS NOT NULL AND pack_version IS NOT NULL)
        ),
        FOREIGN KEY (pack_id, pack_version)
          REFERENCES study_packs(pack_id, version) ON DELETE RESTRICT
      );
      CREATE INDEX quiz_attempts_by_subject
        ON quiz_attempts(subject_id, completed_at);

      CREATE TABLE quiz_attempt_packs (
        attempt_id TEXT NOT NULL,
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        PRIMARY KEY (attempt_id, pack_id, pack_version),
        FOREIGN KEY (attempt_id)
          REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
        FOREIGN KEY (pack_id, pack_version)
          REFERENCES study_packs(pack_id, version) ON DELETE RESTRICT
      );

      CREATE TABLE quiz_attempt_questions (
        attempt_id TEXT NOT NULL,
        question_order INTEGER NOT NULL CHECK (question_order >= 0),
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        question_id TEXT NOT NULL,
        selected_answer INTEGER,
        correct_answer INTEGER NOT NULL,
        is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
        question_snapshot TEXT NOT NULL,
        PRIMARY KEY (attempt_id, question_order),
        FOREIGN KEY (attempt_id)
          REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
        FOREIGN KEY (pack_id, pack_version)
          REFERENCES study_packs(pack_id, version) ON DELETE RESTRICT
      );

      CREATE TABLE quiz_progress (
        subject_id TEXT NOT NULL,
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        quiz_type TEXT NOT NULL,
        attempt_count INTEGER NOT NULL CHECK (attempt_count >= 0),
        latest_score INTEGER NOT NULL CHECK (latest_score >= 0),
        best_score INTEGER NOT NULL CHECK (best_score >= 0),
        total_questions INTEGER NOT NULL CHECK (total_questions > 0),
        passed INTEGER NOT NULL CHECK (passed IN (0, 1)),
        PRIMARY KEY (subject_id, pack_id, pack_version, quiz_type),
        FOREIGN KEY (pack_id, pack_version)
          REFERENCES study_packs(pack_id, version) ON DELETE RESTRICT
      );

      CREATE TABLE import_history (
        import_id TEXT PRIMARY KEY NOT NULL,
        pack_id TEXT NOT NULL,
        pack_version INTEGER NOT NULL,
        result TEXT NOT NULL CHECK (
          result IN ('installed', 'duplicate', 'rejected')
        ),
        detail TEXT,
        created_at TEXT NOT NULL
      );
    `,
  },
];
