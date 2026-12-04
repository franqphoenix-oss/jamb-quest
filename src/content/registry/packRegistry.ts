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
    version: 1,
    title: "Number Operations",
    description: "Demonstration study content for Mathematics Week 1.",
    requiredQuiz: true,
    lessonCount: 2,
    questionCount: 5,
    lessonIndex: [
      {
        id: "math-number-operations",
        title: "Number operations",
        topicId: "number-operations",
      },
      {
        id: "math-fractions-decimals",
        title: "Fractions and decimals",
        topicId: "fractions-decimals",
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
