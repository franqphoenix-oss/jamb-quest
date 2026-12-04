import type { Lesson } from "@/types/lesson";
import type { SubjectId } from "@/types/subject";

const weekOneLessons: Partial<Record<SubjectId, Lesson[]>> = {
  mathematics: [
    {
      id: "math-number-operations",
      title: "Number operations",
      objective: "Perform basic number operations accurately.",
      keyConcepts: [
        "Addition combines quantities.",
        "Subtraction finds the difference between quantities.",
        "Multiplication represents repeated addition.",
        "Division shares a quantity into equal parts.",
        "When operations are combined, follow the correct order of operations.",
      ],
      workedExample: {
        question: "Simplify: 7 + 5 × 2",
        solutionSteps: [
          "Multiply first: 5 × 2 = 10.",
          "Then add: 7 + 10 = 17.",
        ],
        answer: "17",
      },
    },
    {
      id: "math-fractions-decimals",
      title: "Fractions and decimals",
      objective: "Recognise simple fractions and express them as decimals.",
      keyConcepts: [
        "A fraction represents part of a whole.",
        "The numerator is the top number.",
        "The denominator is the bottom number.",
        "A decimal is another way to represent a fractional value.",
      ],
      workedExample: {
        question: "Convert 1/4 to a decimal.",
        solutionSteps: [
          "Divide the numerator by the denominator.",
          "1 ÷ 4 = 0.25.",
        ],
        answer: "0.25",
      },
    },
  ],
};

export function getLessons(subjectId: SubjectId, weekNumber: number): Lesson[] {
  if (weekNumber !== 1) {
    return [];
  }

  return weekOneLessons[subjectId] ?? [];
}
