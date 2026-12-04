export type SubjectId = "mathematics" | "physics" | "chemistry" | "english";

export type WeekStatus = "completed" | "current" | "locked";

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  softColor: string;
}

export interface WeekLevel {
  weekNumber: number;
  status: WeekStatus;
}
