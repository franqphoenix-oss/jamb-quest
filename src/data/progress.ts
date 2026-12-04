import type { ProgressData, SubjectProgress } from "@/types/progress";
import type { SubjectId } from "@/types/subject";

export const PROGRESS_STORAGE_KEY = "@jamb-quest/progress";

export function createEmptySubjectProgress(): SubjectProgress {
  return {
    completedLessons: [],
    quizzes: {},
  };
}

export function createInitialProgress(): ProgressData {
  return {
    version: 1,
    subjects: {
      mathematics: createEmptySubjectProgress(),
      physics: createEmptySubjectProgress(),
      chemistry: createEmptySubjectProgress(),
      english: createEmptySubjectProgress(),
    },
  };
}

export function isSubjectId(value: string): value is SubjectId {
  return (
    value === "mathematics" ||
    value === "physics" ||
    value === "chemistry" ||
    value === "english"
  );
}
