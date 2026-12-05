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

  requireString(pack.packId, `${label}.packId`);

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

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (isObject(value)) {
    const entries = Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`);

    return `{${entries.join(",")}}`;
  }

  return JSON.stringify(value);
}

function main() {
  let sourceText;

  try {
    sourceText = fs.readFileSync(INPUT, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      fail(`Input file not found: ${INPUT}`);
    }
    throw error;
  }

  let source;

  try {
    source = JSON.parse(sourceText);
  } catch {
    fail("Source file contains invalid JSON.");
  }

  if (!isObject(source) || !Array.isArray(source.packs)) {
    fail('Source file must contain a top-level "packs" array.');
  }

  if (Object.keys(source).some((key) => key !== "packs")) {
    fail('Source file may only contain the "packs" field.');
  }

  if (source.packs.length === 0) {
    fail("No packs found in source file.");
  }

  const seenPackIds = new Set();
  const seenSubjectWeeks = new Set();
  const plans = [];

  // PHASE 1: Validate every pack and check existing versions.
  for (let i = 0; i < source.packs.length; i++) {
    const pack = validatePack(source.packs[i], i);

    if (seenPackIds.has(pack.packId)) {
      fail(`Duplicate packId: ${pack.packId}`);
    }

    seenPackIds.add(pack.packId);

    const subjectWeek = `${pack.subjectId}-week-${pack.weekNumber}`;

    if (seenSubjectWeeks.has(subjectWeek)) {
      fail(`Duplicate subject/week pack: ${subjectWeek}`);
    }

    seenSubjectWeeks.add(subjectWeek);

    const week = String(pack.weekNumber).padStart(2, "0");
    const folder = path.join(OUTPUT, pack.subjectId);
    const destination = path.join(folder, `week-${week}.json`);

    let existing = null;

    try {
      existing = JSON.parse(fs.readFileSync(destination, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") {
        fail(
          `Could not read existing pack at ${destination}: ${error.message}`,
        );
      }
    }

    let action = "created";

    if (existing !== null) {
      if (
        !isObject(existing) ||
        !Number.isInteger(existing.version) ||
        existing.version < 1
      ) {
        fail(`Existing pack is invalid: ${destination}`);
      }

      if (existing.packId !== pack.packId) {
        fail(
          `Pack identity conflict at ${destination}: ` +
            `found ${existing.packId}, expected ${pack.packId}.`,
        );
      }

      if (existing.version > pack.version) {
        fail(
          `Version downgrade blocked for ${pack.packId}: ` +
            `existing v${existing.version}, incoming v${pack.version}.`,
        );
      }

      if (existing.version === pack.version) {
        if (stableStringify(existing) !== stableStringify(pack)) {
          fail(
            `Version conflict for ${pack.packId}: ` +
              `version ${pack.version} already exists with different content. ` +
              "Increase the pack version before updating it.",
          );
        }

        action = "unchanged";
      } else {
        action = "updated";
      }
    }

    plans.push({
      pack,
      folder,
      destination,
      action,
    });
  }

  // PHASE 2: Prepare all changed files before replacing any destination.
  const stagedFiles = [];

  try {
    for (const plan of plans) {
      if (plan.action === "unchanged") continue;

      fs.mkdirSync(plan.folder, { recursive: true });

      const temporaryPath = `${plan.destination}.tmp-${process.pid}`;

      fs.writeFileSync(
        temporaryPath,
        `${JSON.stringify(plan.pack, null, 2)}\n`,
        "utf8",
      );

      stagedFiles.push({
        temporaryPath,
        destination: plan.destination,
      });
    }

    // PHASE 3: Move prepared files into their final locations.
    for (const file of stagedFiles) {
      fs.renameSync(file.temporaryPath, file.destination);
    }
  } catch (error) {
    for (const file of stagedFiles) {
      try {
        if (fs.existsSync(file.temporaryPath)) {
          fs.unlinkSync(file.temporaryPath);
        }
      } catch {
        // Preserve the original conversion error.
      }
    }

    throw error;
  }

  // PHASE 4: Report results.
  const counts = {
    created: 0,
    updated: 0,
    unchanged: 0,
  };

  for (const plan of plans) {
    counts[plan.action]++;

    const week = String(plan.pack.weekNumber).padStart(2, "0");

    console.log(
      `${plan.action.toUpperCase()}: ` +
        `assets/study-packs/${plan.pack.subjectId}/week-${week}.json ` +
        `(v${plan.pack.version})`,
    );
  }

  console.log("\nConversion complete.");
  console.log(`Total packs: ${plans.length}`);
  console.log(`Created: ${counts.created}`);
  console.log(`Updated: ${counts.updated}`);
  console.log(`Unchanged: ${counts.unchanged}`);
}

try {
  main();
} catch (error) {
  console.error(`\nConversion failed: ${error.message}`);
  process.exitCode = 1;
}
