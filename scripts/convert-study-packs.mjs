import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const INPUT = path.join(ROOT, "study-packs-source.json");
const OUTPUT = path.join(ROOT, "assets", "study-packs");

const SUBJECTS = ["mathematics", "physics", "chemistry", "english"];

const SECTION_TYPES = [
  "text",
  "example",
  "formula",
  "equation",
  "reaction",
  "passage",
  "grammar",
  "exercise",
  "explanation",
];

const DIFFICULTIES = ["easy", "medium", "hard"];

function fail(message) {
  throw new Error(message);
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireObject(value, label) {
  if (!isObject(value)) fail(`${label} must be an object.`);
}

function requireString(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    fail(`${label} must be a non-empty string.`);
  }
}

function requireStringArray(value, label) {
  if (!Array.isArray(value) || value.length === 0) {
    fail(`${label} must be a non-empty array.`);
  }

  value.forEach((item, index) => requireString(item, `${label}[${index}]`));
}

function requireKeys(value, required, optional, label) {
  requireObject(value, label);

  const allowed = new Set([...required, ...optional]);
  const missing = required.filter((key) => !(key in value));
  const unknown = Object.keys(value).filter((key) => !allowed.has(key));

  if (missing.length) fail(`${label}: missing fields: ${missing.join(", ")}`);
  if (unknown.length) fail(`${label}: unknown fields: ${unknown.join(", ")}`);
}

function validatePack(pack, index) {
  const label = `packs[${index}]`;

  requireKeys(
    pack,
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
    label,
  );

  if (pack.schemaVersion !== 1) fail(`${label}: schemaVersion must be 1.`);
  if (!/^[a-z0-9._-]+$/.test(pack.packId)) fail(`${label}: invalid packId.`);
  if (!SUBJECTS.includes(pack.subjectId)) fail(`${label}: invalid subjectId.`);
  if (
    !Number.isInteger(pack.weekNumber) ||
    pack.weekNumber < 1 ||
    pack.weekNumber > 16
  ) {
    fail(`${label}: weekNumber must be between 1 and 16.`);
  }
  if (!Number.isInteger(pack.version) || pack.version < 1) {
    fail(`${label}: version must be a positive integer.`);
  }
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(pack.createdAt) ||
    Number.isNaN(Date.parse(`${pack.createdAt}T00:00:00Z`))
  ) {
    fail(`${label}: createdAt must use YYYY-MM-DD.`);
  }

  requireString(pack.title, `${label}.title`);
  requireString(pack.description, `${label}.description`);

  if (typeof pack.requiredQuiz !== "boolean") {
    fail(`${label}: requiredQuiz must be boolean.`);
  }

  if (!Array.isArray(pack.lessons) || pack.lessons.length === 0) {
    fail(`${label}: at least one lesson is required.`);
  }
  if (!Array.isArray(pack.questions)) {
    fail(`${label}.questions must be an array.`);
  }
  if (pack.requiredQuiz && pack.questions.length === 0) {
    fail(`${label}: requiredQuiz is true but there are no questions.`);
  }

  const lessonIds = new Set();
  const topicIds = new Set();

  pack.lessons.forEach((lesson, i) => {
    const name = `${label}.lessons[${i}]`;

    requireKeys(
      lesson,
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
      name,
    );

    ["id", "title", "topicId"].forEach((key) =>
      requireString(lesson[key], `${name}.${key}`),
    );

    if (lessonIds.has(lesson.id))
      fail(`${name}: duplicate lesson ID ${lesson.id}.`);
    lessonIds.add(lesson.id);
    topicIds.add(lesson.topicId);

    if (
      !Number.isInteger(lesson.estimatedMinutes) ||
      lesson.estimatedMinutes < 1 ||
      lesson.estimatedMinutes > 1440
    ) {
      fail(`${name}: estimatedMinutes must be between 1 and 1440.`);
    }

    requireStringArray(lesson.objectives, `${name}.objectives`);

    if (!Array.isArray(lesson.sections) || lesson.sections.length === 0) {
      fail(`${name}: at least one section is required.`);
    }

    lesson.sections.forEach((section, j) => {
      const sectionName = `${name}.sections[${j}]`;

      requireKeys(
        section,
        ["id", "heading", "content", "type"],
        ["structuredData"],
        sectionName,
      );

      ["id", "heading", "content"].forEach((key) =>
        requireString(section[key], `${sectionName}.${key}`),
      );

      if (!SECTION_TYPES.includes(section.type)) {
        fail(`${sectionName}: unsupported section type "${section.type}".`);
      }

      if (
        section.structuredData !== undefined &&
        !isObject(section.structuredData)
      ) {
        fail(`${sectionName}.structuredData must be an object.`);
      }
    });

    if (!Array.isArray(lesson.workedExamples)) {
      fail(`${name}.workedExamples must be an array.`);
    }

    lesson.workedExamples.forEach((example, j) => {
      const exampleName = `${name}.workedExamples[${j}]`;

      requireKeys(
        example,
        ["id", "question", "solutionSteps", "answer"],
        [],
        exampleName,
      );

      ["id", "question", "answer"].forEach((key) =>
        requireString(example[key], `${exampleName}.${key}`),
      );

      if (!Array.isArray(example.solutionSteps)) {
        fail(`${exampleName}.solutionSteps must be an array.`);
      }

      example.solutionSteps.forEach((step, k) =>
        requireString(step, `${exampleName}.solutionSteps[${k}]`),
      );
    });
  });

  const questionIds = new Set();

  pack.questions.forEach((question, i) => {
    const name = `${label}.questions[${i}]`;

    requireKeys(
      question,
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
      name,
    );

    ["id", "topicId", "question", "explanation"].forEach((key) =>
      requireString(question[key], `${name}.${key}`),
    );

    if (questionIds.has(question.id) || lessonIds.has(question.id)) {
      fail(`${name}: duplicate lesson/question ID ${question.id}.`);
    }
    questionIds.add(question.id);

    if (!topicIds.has(question.topicId)) {
      fail(`${name}: topicId "${question.topicId}" does not match any lesson.`);
    }

    if (!DIFFICULTIES.includes(question.difficulty)) {
      fail(`${name}: invalid difficulty.`);
    }

    if (
      !Array.isArray(question.options) ||
      question.options.length < 2 ||
      question.options.length > 12
    ) {
      fail(`${name}: options must contain 2–12 choices.`);
    }

    question.options.forEach((option, j) =>
      requireString(option, `${name}.options[${j}]`),
    );

    if (new Set(question.options).size !== question.options.length) {
      fail(`${name}: options must be unique.`);
    }

    if (
      !Number.isInteger(question.correctAnswer) ||
      question.correctAnswer < 0 ||
      question.correctAnswer >= question.options.length
    ) {
      fail(`${name}: correctAnswer must be a valid zero-based option index.`);
    }
  });

  return pack;
}

function main() {
  if (!fs.existsSync(INPUT)) {
    fail(`Input file not found: ${INPUT}`);
  }

  const source = JSON.parse(fs.readFileSync(INPUT, "utf8"));

  if (!isObject(source) || !Array.isArray(source.packs)) {
    fail('Source file must contain a top-level "packs" array.');
  }

  if (source.packs.length === 0) fail("No packs found in source file.");

  const seen = new Set();

  for (let i = 0; i < source.packs.length; i++) {
    const pack = validatePack(source.packs[i], i);
    const key = `${pack.subjectId}-week-${pack.weekNumber}`;

    if (seen.has(key)) fail(`Duplicate subject/week pack: ${key}`);
    seen.add(key);

    const week = String(pack.weekNumber).padStart(2, "0");
    const folder = path.join(OUTPUT, pack.subjectId);
    const destination = path.join(folder, `week-${week}.json`);

    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(destination, `${JSON.stringify(pack, null, 2)}\n`, "utf8");

    console.log(
      `Created: assets/study-packs/${pack.subjectId}/week-${week}.json`,
    );
  }

  console.log(`\nSuccessfully converted ${source.packs.length} study pack(s).`);
}

try {
  main();
} catch (error) {
  console.error(`\nConversion failed: ${error.message}`);
  process.exitCode = 1;
}
