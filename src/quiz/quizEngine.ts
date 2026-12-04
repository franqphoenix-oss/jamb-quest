import type {
  Difficulty,
  StudyPack,
  StudyPackQuestion,
} from "@/content/types/studyPack";
import type { SubjectId } from "@/types/subject";

export type QuizType = "weekly" | "topic" | "difficulty" | "revision";

export interface QuizQuestionRef {
  packId: string;
  packVersion: number;
  subjectId: SubjectId;
  weekNumber: number;
  question: StudyPackQuestion;
}

export interface QuizSelectionOptions {
  type: QuizType;
  count?: number;
  topicId?: string;
  difficulty?: Difficulty;
  random?: () => number;
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function groupKey(question: StudyPackQuestion, type: QuizType) {
  if (type === "topic") {
    return question.difficulty;
  }
  if (type === "difficulty") {
    return question.topicId;
  }
  return `${question.topicId}:${question.difficulty}`;
}

function balancedSelection(
  questions: QuizQuestionRef[],
  count: number,
  type: QuizType,
  random: () => number,
): QuizQuestionRef[] {
  const groups = new Map<string, QuizQuestionRef[]>();
  for (const reference of questions) {
    const key = groupKey(reference.question, type);
    const group = groups.get(key);
    if (group) {
      group.push(reference);
    } else {
      groups.set(key, [reference]);
    }
  }

  const buckets = shuffled(
    [...groups.values()].map((group) => shuffled(group, random)),
    random,
  );
  const result: QuizQuestionRef[] = [];
  let index = 0;
  while (result.length < count) {
    const bucket = buckets[index % buckets.length];
    const selected = bucket.shift();
    if (selected) {
      result.push(selected);
    }
    if (buckets.every((candidate) => candidate.length === 0)) {
      break;
    }
    index += 1;
  }
  return result;
}

export function selectQuizQuestions(
  packs: StudyPack[],
  options: QuizSelectionOptions,
): QuizQuestionRef[] {
  const random = options.random ?? Math.random;
  const allQuestions = packs.flatMap((pack) =>
    pack.questions.map((question) => ({
      packId: pack.packId,
      packVersion: pack.version,
      subjectId: pack.subjectId,
      weekNumber: pack.weekNumber,
      question,
    })),
  );

  const filtered = allQuestions.filter((reference) => {
    if (options.type === "topic" && reference.question.topicId !== options.topicId) {
      return false;
    }
    if (
      options.type === "difficulty" &&
      reference.question.difficulty !== options.difficulty
    ) {
      return false;
    }
    return true;
  });

  if (options.type === "topic" && !options.topicId) {
    throw new Error("A topic ID is required for a topic quiz.");
  }
  if (options.type === "difficulty" && !options.difficulty) {
    throw new Error("A difficulty is required for a difficulty quiz.");
  }

  const count = options.count ?? filtered.length;
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Quiz question count must be a positive integer.");
  }

  const unique = new Map<string, QuizQuestionRef>();
  for (const reference of filtered) {
    const key = `${reference.packId}@${reference.packVersion}:${reference.question.id}`;
    unique.set(key, reference);
  }

  return balancedSelection(
    [...unique.values()],
    Math.min(count, unique.size),
    options.type,
    random,
  );
}
