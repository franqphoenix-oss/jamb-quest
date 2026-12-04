import type { QuizSet } from "@/types/quiz";
import type { SubjectId } from "@/types/subject";

import { mathematicsPractice } from "@/data/quizzes";

export function getQuizForWeek(
  subjectId: SubjectId,
  weekNumber: number,
): QuizSet | undefined {
  if (subjectId === "mathematics" && weekNumber === 1) {
    return mathematicsPractice;
  }

  return undefined;
}
