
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

const REQUIRED_HEADERS = [
  "case",
  "browser-test outcome",
  "evidence path",
  "error or uncertainty reason",
] as const;

type BrowserOutcome =
  | "PASS"
  | "FAIL"
  | "INCONCLUSIVE"
  | "NOT RUN";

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

    // Permit additional columns, including a ninth column.
    if (
      caseIndex < 0 ||
      outcomeIndex < 0 ||
      evidenceIndex < 0 ||
      reasonIndex < 0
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

function updateMarkdown(
  markdown: string,
  results: Map<string, CaseResult>,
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

    // Update ONLY browser-related columns.
    // Ground truth and both evaluator predictions remain unchanged.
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

function main(): void {
  if (!fs.existsSync(RESULTS_MD)) {
    throw new Error(`Missing results document: ${RESULTS_MD}`);
  }

  // Load and validate everything before writing the Markdown file.
  const original = fs.readFileSync(RESULTS_MD, "utf8");
  const results = loadResults();
  const updated = updateMarkdown(original, results);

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

  console.log(
    "\nGround-truth labels and evaluator predictions were preserved.",
  );

  console.log(
    "Note: Browser-test outcomes do not establish design-system compliance.",
  );
}

main();
