import { isSubjectId } from "@/data/progress";

import type {
  Difficulty,
  LessonSection,
  LessonSectionType,
  StudyPack,
  StudyPackLesson,
  StudyPackQuestion,
  StudyWorkedExample,
  StructuredValue,
} from "@/content/types/studyPack";

const MAX_PACK_ITEMS = 5_000;
const MAX_TEXT_LENGTH = 100_000;
const MAX_STRUCTURED_DEPTH = 10;

export class StudyPackValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StudyPackValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new StudyPackValidationError(`${path} must be an object.`);
  }
  return value;
}

function requireExactKeys(
  value: Record<string, unknown>,
  required: string[],
  optional: string[],
  path: string,
) {
  const allowed = new Set([...required, ...optional]);

  for (const key of required) {
    if (!(key in value)) {
      throw new StudyPackValidationError(`${path}.${key} is required.`);
    }
  }

  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      throw new StudyPackValidationError(`${path}.${key} is not supported.`);
    }
  }
}

function requireString(
  value: unknown,
  path: string,
  maximumLength = MAX_TEXT_LENGTH,
): string {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maximumLength
  ) {
    throw new StudyPackValidationError(
      `${path} must be a non-empty string of at most ${maximumLength} characters.`,
    );
  }
  return value;
}

function requireId(value: unknown, path: string): string {
  const id = requireString(value, path, 128);
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(id)) {
    throw new StudyPackValidationError(
      `${path} contains unsupported characters.`,
    );
  }
  return id;
}

function requireStringArray(
  value: unknown,
  path: string,
  minimumLength = 1,
): string[] {
  if (
    !Array.isArray(value) ||
    value.length < minimumLength ||
    value.length > MAX_PACK_ITEMS
  ) {
    throw new StudyPackValidationError(
      `${path} must contain between ${minimumLength} and ${MAX_PACK_ITEMS} items.`,
    );
  }

  return value.map((item, index) => requireString(item, `${path}[${index}]`));
}

function requireUnique(values: string[], path: string) {
  if (new Set(values).size !== values.length) {
    throw new StudyPackValidationError(`${path} contains duplicate IDs.`);
  }
}

function validateStructuredValue(
  value: unknown,
  path: string,
  depth = 0,
): StructuredValue {
  if (depth > MAX_STRUCTURED_DEPTH) {
    throw new StudyPackValidationError(
      `${path} exceeds the maximum structured-data depth.`,
    );
  }

  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new StudyPackValidationError(
        `${path} must contain finite numbers.`,
      );
    }
    return value;
  }

  if (Array.isArray(value)) {
    if (value.length > MAX_PACK_ITEMS) {
      throw new StudyPackValidationError(`${path} contains too many items.`);
    }
    return value.map((item, index) =>
      validateStructuredValue(item, `${path}[${index}]`, depth + 1),
    );
  }

  if (isRecord(value)) {
    const result: Record<string, StructuredValue> = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (
        key.length === 0 ||
        key.length > 128 ||
        key === "__proto__" ||
        key === "constructor" ||
        key === "prototype"
      ) {
        throw new StudyPackValidationError(`${path} has an invalid key.`);
      }
      result[key] = validateStructuredValue(
        nestedValue,
        `${path}.${key}`,
        depth + 1,
      );
    }
    return result;
  }

  throw new StudyPackValidationError(`${path} contains unsupported data.`);
}

function validateWorkedExample(
  value: unknown,
  path: string,
): StudyWorkedExample {
  const object = requireRecord(value, path);
  requireExactKeys(
    object,
    ["id", "question", "solutionSteps", "answer"],
    [],
    path,
  );

  return {
    id: requireId(object.id, `${path}.id`),
    question: requireString(object.question, `${path}.question`),
    solutionSteps: requireStringArray(
      object.solutionSteps,
      `${path}.solutionSteps`,
    ),
    answer: requireString(object.answer, `${path}.answer`),
  };
}

function validateSection(value: unknown, path: string): LessonSection {
  const object = requireRecord(value, path);
  requireExactKeys(
    object,
    ["id", "heading", "content", "type"],
    ["structuredData"],
    path,
  );

  const sectionType = object.type;
  if (
    sectionType !== "text" &&
    sectionType !== "example" &&
    sectionType !== "formula" &&
    sectionType !== "equation" &&
    sectionType !== "reaction" &&
    sectionType !== "passage" &&
    sectionType !== "grammar" &&
    sectionType !== "exercise" &&
    sectionType !== "explanation"
  ) {
    throw new StudyPackValidationError(`${path}.type is not supported.`);
  }

  let structuredData: Record<string, StructuredValue> | undefined;
  if (object.structuredData !== undefined) {
    const data = requireRecord(object.structuredData, `${path}.structuredData`);
    structuredData = {};
    for (const [key, value] of Object.entries(data)) {
      structuredData[key] = validateStructuredValue(
        value,
        `${path}.structuredData.${key}`,
      );
    }
  }

  return {
    id: requireId(object.id, `${path}.id`),
    heading: requireString(object.heading, `${path}.heading`, 200),
    content: requireString(object.content, `${path}.content`),
    type: sectionType,
    ...(structuredData === undefined ? {} : { structuredData }),
  };
}

function validateLesson(value: unknown, path: string): StudyPackLesson {
  const object = requireRecord(value, path);
  requireExactKeys(
    object,
    [
      "id",
      "title",
      "topicId",
      "estimatedMinutes",
      "objectives",
      "sections",
      "workedExamples",
    ],
    [],
    path,
  );

  const estimatedMinutes = object.estimatedMinutes;
  if (
    typeof estimatedMinutes !== "number" ||
    !Number.isInteger(estimatedMinutes) ||
    estimatedMinutes < 1 ||
    estimatedMinutes > 24 * 60
  ) {
    throw new StudyPackValidationError(
      `${path}.estimatedMinutes must be an integer from 1 to 1440.`,
    );
  }

  if (
    !Array.isArray(object.sections) ||
    object.sections.length < 1 ||
    object.sections.length > MAX_PACK_ITEMS
  ) {
    throw new StudyPackValidationError(
      `${path}.sections must contain at least one section.`,
    );
  }

  if (
    !Array.isArray(object.workedExamples) ||
    object.workedExamples.length > MAX_PACK_ITEMS
  ) {
    throw new StudyPackValidationError(
      `${path}.workedExamples must be an array.`,
    );
  }

  const sections = object.sections.map((section, index) =>
    validateSection(section, `${path}.sections[${index}]`),
  );
  const workedExamples = object.workedExamples.map((example, index) =>
    validateWorkedExample(example, `${path}.workedExamples[${index}]`),
  );
  requireUnique(
    sections.map((section) => section.id),
    `${path}.sections`,
  );
  requireUnique(
    workedExamples.map((example) => example.id),
    `${path}.workedExamples`,
  );

  return {
    id: requireId(object.id, `${path}.id`),
    title: requireString(object.title, `${path}.title`, 300),
    topicId: requireId(object.topicId, `${path}.topicId`),
    estimatedMinutes,
    objectives: requireStringArray(object.objectives, `${path}.objectives`),
    sections,
    workedExamples,
  };
}

function validateQuestion(value: unknown, path: string): StudyPackQuestion {
  const object = requireRecord(value, path);
  requireExactKeys(
    object,
    [
      "id",
      "topicId",
      "difficulty",
      "question",
      "options",
      "correctAnswer",
      "explanation",
    ],
    [],
    path,
  );

  const difficulty = object.difficulty;
  if (
    difficulty !== "easy" &&
    difficulty !== "medium" &&
    difficulty !== "hard"
  ) {
    throw new StudyPackValidationError(`${path}.difficulty is invalid.`);
  }

  if (
    !Array.isArray(object.options) ||
    object.options.length < 2 ||
    object.options.length > 12
  ) {
    throw new StudyPackValidationError(
      `${path}.options must contain between 2 and 12 choices.`,
    );
  }
  const options = object.options.map((option, index) =>
    requireString(option, `${path}.options[${index}]`, 5_000),
  );

  if (
    new Set(options.map((option) => option.trim().toLocaleLowerCase())).size !==
    options.length
  ) {
    throw new StudyPackValidationError(`${path}.options contains duplicates.`);
  }

  const correctAnswer = object.correctAnswer;
  if (
    typeof correctAnswer !== "number" ||
    !Number.isInteger(correctAnswer) ||
    correctAnswer < 0 ||
    correctAnswer >= options.length
  ) {
    throw new StudyPackValidationError(
      `${path}.correctAnswer must reference an existing option.`,
    );
  }

  return {
    id: requireId(object.id, `${path}.id`),
    topicId: requireId(object.topicId, `${path}.topicId`),
    difficulty,
    question: requireString(object.question, `${path}.question`),
    options,
    correctAnswer,
    explanation: requireString(object.explanation, `${path}.explanation`),
  };
}

export function validateStudyPack(value: unknown): StudyPack {
  const object = requireRecord(value, "pack");
  requireExactKeys(
    object,
    [
      "schemaVersion",
      "packId",
      "subjectId",
      "weekNumber",
      "title",
      "description",
      "version",
      "createdAt",
      "requiredQuiz",
      "lessons",
      "questions",
    ],
    [],
    "pack",
  );

  if (object.schemaVersion !== 1) {
    throw new StudyPackValidationError(
      "pack.schemaVersion is unsupported; expected version 1.",
    );
  }

  const packId = requireString(object.packId, "pack.packId", 100);
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(packId)) {
    throw new StudyPackValidationError(
      "pack.packId must use lowercase letters, numbers, dots, underscores or hyphens.",
    );
  }

  if (typeof object.subjectId !== "string" || !isSubjectId(object.subjectId)) {
    throw new StudyPackValidationError(
      "pack.subjectId must be one of mathematics, physics, chemistry or english.",
    );
  }

  const weekNumber = object.weekNumber;
  if (
    typeof weekNumber !== "number" ||
    !Number.isInteger(weekNumber) ||
    weekNumber < 1 ||
    weekNumber > 16
  ) {
    throw new StudyPackValidationError(
      "pack.weekNumber must be an integer from 1 to 16.",
    );
  }

  const version = object.version;
  if (
    typeof version !== "number" ||
    !Number.isInteger(version) ||
    version < 1
  ) {
    throw new StudyPackValidationError(
      "pack.version must be a positive integer.",
    );
  }

  const createdAt = requireString(object.createdAt, "pack.createdAt", 40);
  const date = new Date(`${createdAt}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(createdAt) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== createdAt
  ) {
    throw new StudyPackValidationError(
      "pack.createdAt must be a valid YYYY-MM-DD date.",
    );
  }

  if (typeof object.requiredQuiz !== "boolean") {
    throw new StudyPackValidationError("pack.requiredQuiz must be a boolean.");
  }

  if (
    !Array.isArray(object.lessons) ||
    object.lessons.length < 1 ||
    object.lessons.length > MAX_PACK_ITEMS
  ) {
    throw new StudyPackValidationError(
      "pack.lessons must contain at least one lesson.",
    );
  }

  if (
    !Array.isArray(object.questions) ||
    object.questions.length > MAX_PACK_ITEMS
  ) {
    throw new StudyPackValidationError("pack.questions must be an array.");
  }

  if (object.requiredQuiz && object.questions.length === 0) {
    throw new StudyPackValidationError(
      "pack.questions must not be empty when requiredQuiz is true.",
    );
  }

  const lessons = object.lessons.map((lesson, index) =>
    validateLesson(lesson, `pack.lessons[${index}]`),
  );
  const questions = object.questions.map((question, index) =>
    validateQuestion(question, `pack.questions[${index}]`),
  );

  requireUnique(
    lessons.map((lesson) => lesson.id),
    "pack.lessons",
  );
  requireUnique(
    questions.map((question) => question.id),
    "pack.questions",
  );

  const topicIds = new Set(lessons.map((lesson) => lesson.topicId));
  for (const question of questions) {
    if (!topicIds.has(question.topicId)) {
      throw new StudyPackValidationError(
        `Question ${question.id} references unknown topic "${question.topicId}".`,
      );
    }
  }

  return {
    schemaVersion: 1,
    packId,
    subjectId: object.subjectId,
    weekNumber,
    title: requireString(object.title, "pack.title", 300),
    description: requireString(object.description, "pack.description"),
    version,
    createdAt,
    requiredQuiz: object.requiredQuiz,
    lessons,
    questions,
  };
}

const MAX_COLLECTION_PACKS = 64;

export function validateStudyPackCollection(value: unknown): StudyPack[] {
  const collection = requireRecord(value, "collection");

  requireExactKeys(collection, ["packs"], [], "collection");

  if (
    !Array.isArray(collection.packs) ||
    collection.packs.length < 1 ||
    collection.packs.length > MAX_COLLECTION_PACKS
  ) {
    throw new StudyPackValidationError(
      `collection.packs must contain between 1 and ${MAX_COLLECTION_PACKS} study packs.`,
    );
  }

  const packs = collection.packs.map((pack, index) => {
    try {
      return validateStudyPack(pack);
    } catch (error) {
      if (error instanceof Error) {
        throw new StudyPackValidationError(`packs[${index}]: ${error.message}`);
      }
      throw error;
    }
  });

  const packIds = new Set<string>();
  const subjectWeeks = new Set<string>();

  for (const pack of packs) {
    if (packIds.has(pack.packId)) {
      throw new StudyPackValidationError(
        `Duplicate packId in collection: ${pack.packId}.`,
      );
    }

    packIds.add(pack.packId);

    const subjectWeek = `${pack.subjectId}:week-${pack.weekNumber}`;

    if (subjectWeeks.has(subjectWeek)) {
      throw new StudyPackValidationError(
        `Multiple packs target ${pack.subjectId}, week ${pack.weekNumber}.`,
      );
    }

    subjectWeeks.add(subjectWeek);
  }

  return packs;
}
