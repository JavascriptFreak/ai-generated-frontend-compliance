
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const RESULTS_MD = path.join(
  ROOT,
  "src/docs/pilot/pilot-results.md",
);

const PLAYWRIGHT_JSON = path.join(
  ROOT,
  "test-results/results.json",
);

const STRUCTURAL_PREDICTIONS_JSON = path.join(
  ROOT,
  "src/docs/pilot/generated/structural-only-predictions.json",
);

const FUNCTIONAL_PREDICTIONS_JSON = path.join(
  ROOT,
  "src/docs/pilot/generated/functional-aware-predictions.json",
);

const REQUIRED_HEADERS = [
  "case",
  "structural-only prediction",
  "functional-aware prediction",
  "browser-test outcome",
  "evidence path",
  "error or uncertainty reason",
] as const;

type BrowserOutcome =
  | "PASS"
  | "FAIL"
  | "INCONCLUSIVE"
  | "NOT RUN";

type StructuralPrediction =
  | "Compliant"
  | "Violation"
  | "Uncertain"
  | "Pending";

type FunctionalPrediction =
  | "Compliant"
  | "Violation"
  | "Equivalent alternative"
  | "Structural violation, behavior equivalent"
  | "Structurally compliant, behavior preserved"
  | "Uncertain"
  | "Pending";

type JsonObject = Record<string, unknown>;

interface PlaywrightError {
  message?: string;
  value?: string;
}

interface PlaywrightResult {
  status?: string;
  error?: PlaywrightError;
  errors?: PlaywrightError[];
}

interface PlaywrightTest {
  title?: string;
  titlePath?: string[];
  status?: string;
  results?: PlaywrightResult[];
}

interface PlaywrightSpec {
  title?: string;
  titlePath?: string[];
  tests?: PlaywrightTest[];
}

interface PlaywrightSuite {
  title?: string;
  file?: string;
  suites?: PlaywrightSuite[];
  specs?: PlaywrightSpec[];
}

interface PlaywrightReport {
  suites?: PlaywrightSuite[];
}

interface CaseResult {
  outcome: BrowserOutcome;
  evidence: string;
  reason: string;
}

interface TableLocation {
  headerIndex: number;
  separatorIndex: number;
  endIndex: number;
  headers: string[];
  caseIndex: number;
  outcomeIndex: number;
  evidenceIndex: number;
  reasonIndex: number;
  structuralPredictionIndex: number;
  functionalPredictionIndex: number;
  structuralGroundTruthIndex: number;
  functionalGroundTruthIndex: number;
}

function normalize(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/**
 * Split a Markdown table row without splitting escaped pipes (\|).
 */
function splitMarkdownRow(line: string): string[] {
  let content = line.trim();

  if (content.startsWith("|")) {
    content = content.slice(1);
  }

  if (content.endsWith("|")) {
    // A final escaped pipe is content, not a table delimiter.
    let backslashes = 0;

    for (
      let i = content.length - 2;
      i >= 0 && content[i] === "\\";
      i--
    ) {
      backslashes++;
    }

    if (backslashes % 2 === 0) {
      content = content.slice(0, -1);
    }
  }

  const cells: string[] = [];
  let current = "";

  for (let i = 0; i < content.length; i++) {
    const char = content[i];

    if (char === "\\" && i + 1 < content.length) {
      current += char + content[i + 1];
      i++;
      continue;
    }

    if (char === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());

  return cells;
}

function escapeCell(value: string): string {
  return value
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeRow(cells: string[]): string {
  return `| ${cells.map(escapeCell).join(" | ")} |`;
}

function extractCaseId(value: string): string | null {
  // Accept P01, P1, P09, etc.
  const match = value.match(/\bP0?(\d{1,2})\b/i);

  if (!match) {
    return null;
  }

  const number = Number(match[1]);

  if (number < 1 || number > 9) {
    return null;
  }

  return `P${String(number).padStart(2, "0")}`;
}

function isSeparator(line: string, expectedColumns: number): boolean {
  const cells = splitMarkdownRow(line);

  return (
    cells.length === expectedColumns &&
    cells.every((cell) => /^:?-{3,}:?$/.test(cell))
  );
}

function locateTable(lines: string[]): TableLocation {
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|")) {
      continue;
    }

    const headers = splitMarkdownRow(lines[i]);
    const normalizedHeaders = headers.map(normalize);

    const caseIndex = normalizedHeaders.findIndex(
      (header) => header === "case",
    );

    const outcomeIndex = normalizedHeaders.findIndex(
      (header) => header.includes("browser-test outcome"),
    );

    const evidenceIndex = normalizedHeaders.findIndex(
      (header) => header === "evidence path",
    );

    const reasonIndex = normalizedHeaders.findIndex(
      (header) =>
        header.includes("error or uncertainty reason"),
    );
    const structuralPredictionIndex = normalizedHeaders.findIndex(
      (header) => header === "structural-only prediction",
    );
    const functionalPredictionIndex = normalizedHeaders.findIndex(
      (header) => header === "functional-aware prediction",
    );
    const structuralGroundTruthIndex = normalizedHeaders.findIndex(
      (header) => header.includes("ground-truth structural label"),
    );
    const functionalGroundTruthIndex = normalizedHeaders.findIndex(
      (header) => header.includes("ground-truth functional equivalence"),
    );

    // Require prediction, ground-truth, and browser-evidence columns.
    if (
      caseIndex < 0 ||
      outcomeIndex < 0 ||
      evidenceIndex < 0 ||
      reasonIndex < 0 ||
      structuralPredictionIndex < 0 ||
      functionalPredictionIndex < 0 ||
      structuralGroundTruthIndex < 0 ||
      functionalGroundTruthIndex < 0
    ) {
      continue;
    }

    let separatorIndex = i + 1;

    while (
      separatorIndex < lines.length &&
      !lines[separatorIndex].trim()
    ) {
      separatorIndex++;
    }

    if (
      separatorIndex >= lines.length ||
      !isSeparator(lines[separatorIndex], headers.length)
    ) {
      throw new Error(
        `Invalid Markdown table separator after line ${i + 1}.`,
      );
    }

    let endIndex = separatorIndex + 1;

    while (
      endIndex < lines.length &&
      lines[endIndex].trim().startsWith("|")
    ) {
      endIndex++;
    }

    return {
      headerIndex: i,
      separatorIndex,
      endIndex,
      headers: normalizedHeaders,
      caseIndex,
      outcomeIndex,
      evidenceIndex,
      reasonIndex,
      structuralPredictionIndex,
      functionalPredictionIndex,
      structuralGroundTruthIndex,
      functionalGroundTruthIndex,
    };
  }

  throw new Error(
    "Could not locate the results table. Expected columns: " +
      REQUIRED_HEADERS.join(", ") +
      ". Check the Markdown header names.",
  );
}

function getFailureReason(tests: PlaywrightTest[]): string {
  for (const test of tests) {
    for (const result of test.results ?? []) {
      const errors = [
        ...(result.errors ?? []),
        ...(result.error ? [result.error] : []),
      ];

      for (const error of errors) {
        const message = error.message ?? error.value;

        if (message) {
          return message
            .split(/\r?\n/)[0]
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 300);
        }
      }
    }
  }

  return "One or more Playwright assertions failed.";
}

function getOutcome(tests: PlaywrightTest[]): CaseResult {
  const evidence = path
    .relative(ROOT, PLAYWRIGHT_JSON)
    .split(path.sep)
    .join("/");

  if (tests.length === 0) {
    return {
      outcome: "NOT RUN",
      evidence,
      reason: "No matching Playwright test found in the JSON report.",
    };
  }

  const statuses: BrowserOutcome[] = tests.map((test) => {
    if (test.status === "unexpected") return "FAIL";
    if (test.status === "flaky") return "INCONCLUSIVE";
    if (test.status === "skipped") return "NOT RUN";
    if (test.status === "expected") return "PASS";

    const results = test.results ?? [];
    const resultStatuses = results.map((result) => result.status);

    if (resultStatuses.length === 0) {
      return "NOT RUN";
    }

    if (
      resultStatuses.some((status) =>
        ["failed", "timedOut", "interrupted"].includes(status ?? ""),
      )
    ) {
      return "FAIL";
    }

    if (resultStatuses.every((status) => status === "skipped")) {
      return "NOT RUN";
    }

    if (resultStatuses.every((status) => status === "passed")) {
      return "PASS";
    }

    return "INCONCLUSIVE";
  });

  // Failure takes precedence if multiple tests map to the same case.
  if (statuses.includes("FAIL")) {
    return {
      outcome: "FAIL",
      evidence,
      reason: getFailureReason(tests),
    };
  }

  if (statuses.includes("INCONCLUSIVE")) {
    return {
      outcome: "INCONCLUSIVE",
      evidence,
      reason: "The Playwright result is flaky or inconclusive.",
    };
  }

  if (statuses.includes("NOT RUN")) {
    return {
      outcome: "NOT RUN",
      evidence,
      reason: "One or more matching tests were not run.",
    };
  }

  return {
    outcome: "PASS",
    evidence,
    reason: "All recorded Playwright assertions passed.",
  };
}

function collectTests(
  suites: PlaywrightSuite[],
  output: Map<string, PlaywrightTest[]>,
): void {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) {
      const identifyingText = [
        suite.file ?? "",
        suite.title ?? "",
        spec.title ?? "",
        ...(spec.titlePath ?? []),
      ].join(" ");

      const caseId = extractCaseId(identifyingText);

      if (caseId) {
        const existing = output.get(caseId) ?? [];
        existing.push(...(spec.tests ?? []));
        output.set(caseId, existing);
      }
    }

    collectTests(suite.suites ?? [], output);
  }
}

function loadResults(): Map<string, CaseResult> {
  if (!fs.existsSync(PLAYWRIGHT_JSON)) {
    throw new Error(
      `Missing ${PLAYWRIGHT_JSON}. Run "npx playwright test" first.`,
    );
  }

  const report = JSON.parse(
    fs.readFileSync(PLAYWRIGHT_JSON, "utf8"),
  ) as PlaywrightReport;

  const testsByCase = new Map<string, PlaywrightTest[]>();

  collectTests(report.suites ?? [], testsByCase);

  const results = new Map<string, CaseResult>();

  for (let i = 1; i <= 9; i++) {
    const id = `P${String(i).padStart(2, "0")}`;
    results.set(id, getOutcome(testsByCase.get(id) ?? []));
  }

  return results;
}


function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canonicalCaseId(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  return extractCaseId(String(value));
}

function predictionFromValue(
  value: unknown,
  kind: "structural" | "functional",
): StructuralPrediction | FunctionalPrediction | null {
  if (typeof value === "boolean") {
    return value ? "Violation" : "Compliant";
  }

  if (typeof value !== "string") return null;

  const normalized = value
  .trim()
  .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
  .toLowerCase()
  .replace(/[_-]+/g, " ")
  .replace(/\s+/g, " ");

  if (
    !normalized ||
    ["pending", "not evaluated", "not run", "n/a"].includes(normalized)
  ) {
    return "Pending";
  }

  if (
    ["uncertain", "unknown", "inconclusive", "needs review", "needs-review"]
      .includes(normalized)
  ) {
    return "Uncertain";
  }

  // Combined classifications are functional-aware outcomes, not structural labels.
  if (kind === "functional") {
    if (
      [
        "structural violation behavior equivalent",
        "violation behavior equivalent",
      ].includes(normalized)
    ) {
      return "Structural violation, behavior equivalent";
    }

    if (
      [
        "structurally compliant behavior preserved",
        "structural compliant behavior preserved",
        "structural compliance behavior preserved",
      ].includes(normalized)
    ) {
      return "Structurally compliant, behavior preserved";
    }

    if (
      [
        "equivalent alternative",
        "equivalent",
        "functionally equivalent",
        "alternative equivalent",
      ].includes(normalized)
    ) {
      return "Equivalent alternative";
    }
  }

  if (
    ["compliant", "compliance", "pass", "passed", "conformant", "no violation"]
      .includes(normalized)
  ) {
    return "Compliant";
  }

  if (
    [
      "violation",
      "non compliant",
      "noncompliant",
      "not compliant",
      "fail",
      "failed",
      "non conformant",
    ].includes(normalized)
  ) {
    return "Violation";
  }

  return null;
}

function caseIdInObject(object: JsonObject): string | null {
  const keys = ["case", "caseid", "case_id", "pilotcase", "pilot_case", "id", "casekey"];
  for (const [key, value] of Object.entries(object)) {
    if (keys.includes(key.toLowerCase().replace(/[-\s]/g, ""))) {
      const id = canonicalCaseId(value);
      if (id) return id;
    }
  }
  return null;
}


function candidatePrediction(
  object: JsonObject,
  kind: "structural" | "functional",
): StructuralPrediction | FunctionalPrediction | null {
  const normalizeKey = (key: string) =>
    key.toLowerCase().replace(/[^a-z0-9]/g, "");

  const preferred = kind === "structural"
    ? [
        "structuralprediction",
        "prediction",
        "predicted",
        "predictedlabel",
        "classification",
        "predictedclass",
        "decision",
        "label",
        "result",
      ]
    : [
        "functionalawareprediction",
        "functionawareprediction",
        "functionalprediction",
        "combinedclassification",
        "prediction",
        "predicted",
        "predictedlabel",
        "classification",
        "predictedclass",
        "decision",
        "label",
        "result",
      ];

  const entries = Object.entries(object);

  for (const key of preferred) {
    const entry = entries.find(
      ([actualKey]) => normalizeKey(actualKey) === key,
    );

    if (!entry) continue;

    const value = entry[1];

    if (isObject(value)) {
      for (const nestedKey of [
        "label",
        "classification",
        "prediction",
        "result",
        "status",
        "outcome",
      ]) {
        const nestedEntry = Object.entries(value).find(
          ([actualKey]) => normalizeKey(actualKey) === nestedKey,
        );

        if (!nestedEntry) continue;

        const parsed = predictionFromValue(nestedEntry[1], kind);
        if (parsed) return parsed;
      }
    } else {
      const parsed = predictionFromValue(value, kind);
      if (parsed) return parsed;
    }
  }

  // Fallback: inspect nested prediction records, excluding ground truth
  // and explanatory metadata.
  for (const [key, value] of entries) {
    if (/ground.?truth|truth|evidence|rule|reason|metric/i.test(key)) {
      continue;
    }

    if (!isObject(value)) continue;

    for (const nestedKey of [
      "label",
      "classification",
      "prediction",
      "result",
      "status",
      "outcome",
    ]) {
      const nestedEntry = Object.entries(value).find(
        ([actualKey]) => normalizeKey(actualKey) === nestedKey,
      );

      if (!nestedEntry) continue;

      const parsed = predictionFromValue(nestedEntry[1], kind);
      if (parsed) return parsed;
    }
  }

  return null;
}


function loadPredictions<T extends StructuralPrediction | FunctionalPrediction>(
  filePath: string,
  kind: "structural" | "functional",
): Map<string, T> {
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Missing ${path.relative(ROOT, filePath)}. Run the corresponding evaluator first.`,
    );
  }

  const data: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const output = new Map<string, T>();

  function visit(value: unknown, parentKey?: string): void {
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (!isObject(value)) return;

    // Support evaluator formats that map case IDs directly to prediction objects.
    const keyedId = canonicalCaseId(parentKey);
    if (keyedId) {
      const parsed = predictionFromValue(value, kind) ?? candidatePrediction(value, kind);
      if (parsed) output.set(keyedId, parsed as T);
    }

    const id = caseIdInObject(value);
    if (id) {
      const parsed = candidatePrediction(value, kind);
      if (parsed) output.set(id, parsed as T);
    }

    for (const [key, child] of Object.entries(value)) {
      if (isObject(child) || Array.isArray(child)) visit(child, key);
    }
  }

  visit(data);
  if (output.size === 0) {
    throw new Error(
      `Could not extract any ${kind} predictions from ${path.relative(ROOT, filePath)}. ` +
        "Check the evaluator JSON schema; no Markdown changes were made.",
    );
  }
  return output;
}

function updateMarkdown(
  markdown: string,
  results: Map<string, CaseResult>,
  structuralPredictions: Map<string, StructuralPrediction>,
  functionalPredictions: Map<string, FunctionalPrediction>,
): string {
  const lines = markdown.split(/\r?\n/);
  const table = locateTable(lines);

  const seen = new Set<string>();
  const updatedRows: string[] = [];

  for (
    let i = table.separatorIndex + 1;
    i < table.endIndex;
    i++
  ) {
    const cells = splitMarkdownRow(lines[i]);

    // Never silently discard a malformed row.
    if (cells.length !== table.headers.length) {
      throw new Error(
        `Malformed table row at line ${i + 1}: expected ` +
          `${table.headers.length} cells, got ${cells.length}. ` +
          "No changes made. Fix the Markdown row and rerun.",
      );
    }

    const id = extractCaseId(cells[table.caseIndex]);

    if (!id) {
      // Preserve non-case rows unchanged.
      updatedRows.push(lines[i]);
      continue;
    }

    if (seen.has(id)) {
      throw new Error(
        `Duplicate case ${id} in the results table. No changes made.`,
      );
    }

    seen.add(id);

    const result = results.get(id);

    if (!result) {
      throw new Error(
        `Missing browser result for ${id}. No changes made.`,
      );
    }

    // Update evaluator predictions and browser evidence only.
    // Ground-truth columns are deliberately never modified.
    cells[table.structuralPredictionIndex] =
      structuralPredictions.get(id) ?? "Pending";
    cells[table.functionalPredictionIndex] =
      functionalPredictions.get(id) ?? "Pending";
    cells[table.outcomeIndex] = result.outcome;
    cells[table.evidenceIndex] = result.evidence;
    cells[table.reasonIndex] = result.reason;

    updatedRows.push(makeRow(cells));
  }

  const missingCases = Array.from({ length: 9 }, (_, i) =>
    `P${String(i + 1).padStart(2, "0")}`,
  ).filter((id) => !seen.has(id));

  if (missingCases.length > 0) {
    throw new Error(
      `Missing cases in results table: ${missingCases.join(", ")}. ` +
        "No changes made.",
    );
  }

  return [
    ...lines.slice(0, table.headerIndex),
    makeRow(splitMarkdownRow(lines[table.headerIndex])),
    lines[table.separatorIndex],
    ...updatedRows,
    ...lines.slice(table.endIndex),
  ].join("\n");
}

function isResolvedStructuralGroundTruth(value: string): boolean {
  const normalized = value.trim().toLowerCase().replace(/[_-]+/g, " ");
  return ["compliant", "violation", "non compliant", "noncompliant", "not compliant"].includes(normalized);
}

function isResolvedFunctionalGroundTruth(value: string): boolean {
  const normalized = value.trim().toLowerCase().replace(/[_-]+/g, " ");
  return [
    "equivalent",
    "not equivalent",
    "functionally equivalent",
    "functionally not equivalent",
    "non equivalent",
    "not functionally equivalent",
  ].includes(normalized);
}

function updateExperimentStatus(
  markdown: string,
  results: Map<string, CaseResult>,
  structuralPredictions: Map<string, StructuralPrediction>,
  functionalPredictions: Map<string, FunctionalPrediction>,
): string {
  const lines = markdown.split(/\r?\n/);
  const table = locateTable(lines);
  let structuralGroundTruthCount = 0;
  let functionalGroundTruthCount = 0;
  let evidenceCount = 0;
  let structuralPredictionCount = 0;
  let functionalPredictionCount = 0;
  for (let i = table.separatorIndex + 1; i < table.endIndex; i++) {
    const cells = splitMarkdownRow(lines[i]);
    if (cells.length !== table.headers.length) continue;
    const id = extractCaseId(cells[table.caseIndex]);
    if (!id) continue;
    if (isResolvedStructuralGroundTruth(cells[table.structuralGroundTruthIndex])) {
      structuralGroundTruthCount++;
    }
    if (isResolvedFunctionalGroundTruth(cells[table.functionalGroundTruthIndex])) {
      functionalGroundTruthCount++;
    }
    if (results.get(id)?.evidence && results.get(id)?.outcome !== "NOT RUN") {
      evidenceCount++;
    }
    if (structuralPredictions.has(id) && structuralPredictions.get(id) !== "Pending") {
      structuralPredictionCount++;
    }
    if (functionalPredictions.has(id) && functionalPredictions.get(id) !== "Pending") {
      functionalPredictionCount++;
    }
  }

  const total = 9;
  const browserRecorded = [...results.values()].filter((r) => r.outcome !== "NOT RUN").length;
  const groundTruthStatus = (count: number) => count === total
    ? `Complete (${count}/${total} cases)`
    : `In progress (${count}/${total} cases resolved)`;
  const predictionStatus = (count: number) => count === total
    ? `Complete (${count}/${total} cases)`
    : `In progress (${count}/${total} cases have predictions)`;
  const browserStatus = browserRecorded === total
    ? `Recorded for all ${total} cases`
    : `Recorded for ${browserRecorded}/${total} cases; remaining cases are not run or lack usable results`;
  const evidenceStatus = evidenceCount === total
    ? `Recorded for all ${total} executed cases`
    : `Recorded for ${evidenceCount}/${total} cases with executed tests`;

  const replacement = [
    "## 2. Experiment Status",
    "",
    "The status below is refreshed from the current results table, generated evaluator predictions, and Playwright report. Ground-truth labels are read from the document and are not changed by this script.",
    "",
    "| Item | Status |",
    "|---|---|",
    `| Initial pilot scope | ${total} cases (P01–P09) |`,
    `| Manual ground-truth structural labels | ${groundTruthStatus(structuralGroundTruthCount)} |`,
    `| Manual ground-truth functional-equivalence labels | ${groundTruthStatus(functionalGroundTruthCount)} |`,
    `| Structural-only predictions | ${predictionStatus(structuralPredictionCount)} |`,
    `| Functional-aware predictions | ${predictionStatus(functionalPredictionCount)} |`,
    `| Playwright browser tests | ${browserStatus} |`,
    `| Evidence collection | ${evidenceStatus} |`,
    "| Confusion matrices and metrics | Recalculate with the dedicated metrics script after predictions or ground-truth labels change |",
    "",
    "Browser-test outcomes are recorded separately from design-system compliance classifications. A passing browser test does not establish structural compliance, and a failed or inconclusive test does not automatically establish a design-system violation.",
    "",
  ];

  const headingIndex = lines.findIndex((line) => /^## 2\. Experiment Status\s*$/.test(line.trim()));
  if (headingIndex < 0) {
    throw new Error('Could not find "## 2. Experiment Status". No changes made.');
  }
  let nextHeadingIndex = headingIndex + 1;
  while (nextHeadingIndex < lines.length && !/^##\s+/.test(lines[nextHeadingIndex])) {
    nextHeadingIndex++;
  }

  return [
    ...lines.slice(0, headingIndex),
    ...replacement,
    ...lines.slice(nextHeadingIndex),
  ].join("\n");
}

function main(): void {
  if (!fs.existsSync(RESULTS_MD)) {
    throw new Error(`Missing results document: ${RESULTS_MD}`);
  }

  // Load and validate everything before writing the Markdown file.
  const original = fs.readFileSync(RESULTS_MD, "utf8");
  const results = loadResults();
  const structuralPredictions =
    loadPredictions<StructuralPrediction>(STRUCTURAL_PREDICTIONS_JSON, "structural");
  const functionalPredictions =
    loadPredictions<FunctionalPrediction>(FUNCTIONAL_PREDICTIONS_JSON, "functional");
  const updatedTable = updateMarkdown(
    original,
    results,
    structuralPredictions,
    functionalPredictions,
  );
  const updated = updateExperimentStatus(
    updatedTable,
    results,
    structuralPredictions,
    functionalPredictions,
  );

  if (updated === original) {
    console.log("Pilot results are already up to date.");
  } else {
    fs.writeFileSync(RESULTS_MD, updated, "utf8");
    console.log(
      `Updated: ${path.relative(ROOT, RESULTS_MD)}`,
    );
  }

  console.log("\nBrowser-test outcomes:");

  for (const [id, result] of results) {
    console.log(`${id}: ${result.outcome}`);
  }

  console.log("\nStructural-only predictions:");
  for (let i = 1; i <= 9; i++) {
    const id = `P${String(i).padStart(2, "0")}`;
    console.log(`${id}: ${structuralPredictions.get(id) ?? "Pending"}`);
  }

  console.log("\nFunctional-aware predictions:");
  for (let i = 1; i <= 9; i++) {
    const id = `P${String(i).padStart(2, "0")}`;
    console.log(`${id}: ${functionalPredictions.get(id) ?? "Pending"}`);
  }

  console.log(
    "\nGround-truth labels were preserved; predictions, browser outcomes, and Section 2 experiment status were updated from current evidence.",
  );
  console.log(
    "Note: Browser-test outcomes do not establish design-system compliance.",
  );
}

main();
