import type { QuizSet } from "@/types/quiz";

export const mathematicsPractice: QuizSet = {
  id: "math-week-1-practice",
  title: "Number Operations",
  subjectId: "mathematics",
  questions: [
    {
      id: "math-q1",
      question: "Simplify: 8 + 4 × 3",
      options: ["36", "20", "24", "32"],
      correctAnswer: 1,
      explanation:
        "Multiplication comes before addition. 4 × 3 = 12, then 8 + 12 = 20.",
    },
    {
      id: "math-q2",
      question: "What is 15% of 200?",
      options: ["15", "20", "30", "35"],
      correctAnswer: 2,
      explanation: "15% of 200 = (15 ÷ 100) × 200 = 30.",
    },
    {
      id: "math-q3",
      question: "Evaluate 48 ÷ 6 × 2.",
      options: ["4", "8", "16", "24"],
      correctAnswer: 2,
      explanation:
        "Division and multiplication have equal priority, so work from left to right: 48 ÷ 6 = 8, then 8 × 2 = 16.",
    },
    {
      id: "math-q4",
      question: "Express 0.75 as a fraction in its simplest form.",
      options: ["1/2", "2/3", "3/4", "4/5"],
      correctAnswer: 2,
      explanation:
        "0.75 = 75/100. Dividing the numerator and denominator by 25 gives 3/4.",
    },
    {
      id: "math-q5",
      question: "Find the value of 7² − 5².",
      options: ["12", "24", "14", "49"],
      correctAnswer: 1,
      explanation: "7² − 5² = 49 − 25 = 24.",
    },
  ],
};
