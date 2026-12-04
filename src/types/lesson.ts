export interface WorkedExample {
  question: string;
  solutionSteps: string[];
  answer: string;
}

export interface Lesson {
  id: string;
  title: string;
  objective: string;
  keyConcepts: string[];
  workedExample: WorkedExample;
}

export interface LessonCollection {
  subjectId: string;
  weekNumber: number;
  lessons: Lesson[];
}
