import type { Subject, SubjectId, WeekLevel } from "@/types/subject";

export const subjects: Subject[] = [
  {
    id: "mathematics",
    name: "Mathematics",
    shortName: "Mathematics",
    description: "Build your mathematical skills, one week at a time.",
    color: "#2563EB",
    softColor: "#E5EDFF",
  },
  {
    id: "physics",
    name: "Physics",
    shortName: "Physics",
    description: "Understand the laws that explain our world.",
    color: "#059669",
    softColor: "#DDF8EC",
  },
  {
    id: "chemistry",
    name: "Chemistry",
    shortName: "Chemistry",
    description: "Explore matter, reactions and the world of chemistry.",
    color: "#EA8A28",
    softColor: "#FFF0DC",
  },
  {
    id: "english",
    name: "Use of English",
    shortName: "English",
    description: "Improve your reading, vocabulary and communication.",
    color: "#9333EA",
    softColor: "#F1E5FF",
  },
];

export const TOTAL_WEEKS = 16;

export function getSubjectById(subjectId: string): Subject | undefined {
  return subjects.find((subject) => subject.id === subjectId);
}

export function getSubjectWeeks(completedWeeks: number): WeekLevel[] {
  return Array.from({ length: TOTAL_WEEKS }, (_, index) => {
    const weekNumber = index + 1;

    let status: WeekLevel["status"];

    if (weekNumber <= completedWeeks) {
      status = "completed";
    } else if (weekNumber === completedWeeks + 1) {
      status = "current";
    } else {
      status = "locked";
    }

    return { weekNumber, status };
  });
}

// Temporary CP-02 baseline.
// Real progress storage and completion logic will be connected later.
export const initialSubjectProgress: Record<SubjectId, number> = {
  mathematics: 0,
  physics: 0,
  chemistry: 0,
  english: 0,
};
