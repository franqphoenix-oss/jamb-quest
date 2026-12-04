import type { SubjectId } from "@/types/subject";

export type Difficulty = "easy" | "medium" | "hard";

export type LessonSectionType =
  | "text"
  | "example"
  | "formula"
  | "equation"
  | "reaction"
  | "passage"
  | "grammar"
  | "exercise"
  | "explanation";

export type StructuredValue =
  | string
  | number
  | boolean
  | null
  | StructuredValue[]
  | { [key: string]: StructuredValue };

export interface LessonSection {
  id: string;
  heading: string;
  content: string;
  type: LessonSectionType;
  structuredData?: Record<string, StructuredValue>;
}

export interface StudyWorkedExample {
  id: string;
  question: string;
  solutionSteps: string[];
  answer: string;
}

export interface StudyPackLesson {
  id: string;
  title: string;
  topicId: string;
  estimatedMinutes: number;
  objectives: string[];
  sections: LessonSection[];
  workedExamples: StudyWorkedExample[];
}

export interface StudyPackQuestion {
  id: string;
  topicId: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyPack {
  schemaVersion: 1;
  packId: string;
  subjectId: SubjectId;
  weekNumber: number;
  title: string;
  description: string;
  version: number;
  createdAt: string;
  requiredQuiz: boolean;
  lessons: StudyPackLesson[];
  questions: StudyPackQuestion[];
}

export type PackSource = "bundled" | "imported";

export interface StudyPackRecord {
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

export interface StudyPackSummary {
  packId: string;
  subjectId: SubjectId;
  weekNumber: number;
  version: number;
  title: string;
  source: PackSource;
  requiredQuiz: boolean;
  lessonCount: number;
  questionCount: number;
  isActive: boolean;
  installedAt: string;
}
