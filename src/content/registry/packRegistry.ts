import type { SubjectId } from "@/types/subject";

export interface BundledPackManifestEntry {
  packId: string;
  subjectId: SubjectId;
  weekNumber: number;
  version: number;
  title: string;
  description: string;
  requiredQuiz: boolean;
  lessonCount: number;
  questionCount: number;
  lessonIndex: Array<{
    id: string;
    title: string;
    topicId: string;
  }>;
  legacyQuizIds?: string[];
  load: () => Promise<unknown>;
}

export const bundledPacks: BundledPackManifestEntry[] = [
  {
    packId: "mathematics-week-01",
    subjectId: "mathematics",
    weekNumber: 1,
    version: 2,
    title: "Number Bases",
    description:
      "Understand place value in different bases, convert numbers between bases, and perform basic operations.",
    requiredQuiz: true,
    lessonCount: 1,
    questionCount: 5,
    lessonIndex: [
      {
        id: "math-w01-number-bases-lesson-01",
        title: "Understanding and Converting Number Bases",
        topicId: "number-bases",
      },
    ],
    legacyQuizIds: ["math-week-1-practice"],
    load: async () =>
      (await import("../../../assets/study-packs/mathematics/week-01.json"))
        .default,
  },
];

export function getBundledPack(
  packId: string,
  version: number,
): BundledPackManifestEntry | undefined {
  return bundledPacks.find(
    (pack) => pack.packId === packId && pack.version === version,
  );
}
