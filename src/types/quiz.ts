import type { SubjectId } from "@/types/subject";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  subjectId: SubjectId;
  questions: QuizQuestion[];
}
