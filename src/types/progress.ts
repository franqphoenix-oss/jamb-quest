import type { SubjectId } from "@/types/subject";

export interface QuizProgress {
  attempts: number;
  latestScore: number;
  bestScore: number;
  passed: boolean;
}

export interface SubjectProgress {
  completedLessons: string[];
  quizzes: Record<string, QuizProgress>;
}

export interface ProgressData {
  version: 1;
  subjects: Record<SubjectId, SubjectProgress>;
}

export interface SubjectProgressStats {
  completedWeeks: number;
  currentWeek: number;
  completedLessons: number;
  passedQuizzes: number;
  totalLessons: number;
}
