
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RESULTS_MD = path.join(
  ROOT,
  "src/docs/pilot/pilot-results.md"
);
const PLAYWRIGHT_JSON = path.join(
  ROOT,
  "test-results/results.json"
);

type Outcome =
  | "PASS"
  | "FAIL"
  | "INCONCLUSIVE"
  | "NOT RUN"
  | "PENDING";

type CaseResult = {
  outcome: Outcome;
  evidence: string;
  reason: string;
};

const CASE_IDS = Array.from(
  { length: 9 },
  (_, index) => `P${String(index + 1).padStart(2, "0")}`
);

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function relativePath(filePath: string): string {
  return path.relative(ROOT, filePath).split(path.sep).join("/");
}

// function findCaseId(title: string): string | null {
//   // Supports P01, P01 Button, and test titles containing P01.
//   const match = title.match(/\bP0[1-9]\b/i);
//   if (match) return match[0].toUpperCase();

//   // Supports existing filenames such as p01-button.spec.ts.
//   const fileMatch = title.match(/\bp0([1-9])[-_.]/i);
//   if (fileMatch) return `P0${fileMatch[1]}`;

//   // Supports the current T01/T02/T03 pilot naming.
//   const taskMatch = title.match(/\bT0([1-9])\b/i);
//   if (taskMatch) return `P0${taskMatch[1]}`;

//   return null;
// }

function findCaseId(
  title: string,
  filePath?: string
): string | null {
  // Prefer the actual test file path: it is the most reliable
  // identifier for the pilot case.
  if (filePath) {
    const fileMatch = filePath.match(
      /(?:^|[/\\])p0([1-9])(?:[-_.]|$)/i
    );

    if (fileMatch) {
      return `P0${fileMatch[1]}`;
    }
  }

  // Fall back to an explicit pilot-case ID in the title.
  const caseMatch = title.match(/\bP0([1-9])\b/i);

  if (caseMatch) {
    return `P0${caseMatch[1]}`;
  }

  // Fall back to the task ID only if no pilot ID is present.
  const taskMatch = title.match(/\bT0([1-9])\b/i);

  if (taskMatch) {
    return `P0${taskMatch[1]}`;
  }

  return null;
}

function readPlaywrightResults(): Map<string, CaseResult> {
  const cases = new Map<string, CaseResult>();

  if (!fs.existsSync(PLAYWRIGHT_JSON)) {
    console.warn(
      `Playwright results not found: ${relativePath(PLAYWRIGHT_JSON)}`
    );
    return cases;
  }

  const report = JSON.parse(
    fs.readFileSync(PLAYWRIGHT_JSON, "utf8")
  );

  function visitSuite(suite: any, parents: string[] = []) {
    const nextParents = suite.title
      ? [...parents, suite.title]
      : parents;

    for (const spec of suite.specs ?? []) {
      const title = [...nextParents, spec.title].join(" ");
      const caseId = findCaseId(title, spec.file);

      if (!caseId) continue;

      const tests = spec.tests ?? [];
      if (tests.length === 0) continue;

      const results = tests.flatMap(
        (test: any) => test.results ?? []
      );

      if (results.length === 0) continue;

      const statuses = results.map((result: any) => result.status);
      const errors = results
        .flatMap((result: any) => result.errors ?? [])
        .map((error: any) => error.message)
        .filter(Boolean);

      const attachments = results.flatMap(
        (result: any) => result.attachments ?? []
      );

      const evidenceFiles = attachments
        .map((attachment: any) => attachment.path)
        .filter(
          (file: unknown): file is string =>
            typeof file === "string" && fs.existsSync(file)
        )
        .map((file: string) => relativePath(file));

      const failed =
        statuses.includes("failed") ||
        statuses.includes("timedOut");

      const skipped = statuses.every(
        (status: string) => status === "skipped"
      );

      const passed = statuses.every(
        (status: string) => status === "passed"
      );

      let outcome: Outcome;
      if (skipped) outcome = "NOT RUN";
      else if (failed) outcome = "FAIL";
      else if (passed) outcome = "PASS";
      else outcome = "INCONCLUSIVE";

      const evidence = fs.existsSync(PLAYWRIGHT_JSON)
        ? relativePath(PLAYWRIGHT_JSON)
        : "Pending";

      const reason = failed
        ? errors.join("; ") ||
          "Playwright test failed or timed out; inspect detailed test output."
        : skipped
          ? "Test was skipped and did not execute."
          : passed
            ? "All recorded Playwright assertions passed."
            : "Execution did not establish a conclusive outcome.";

      const previous = cases.get(caseId);

      // Do not overwrite a case with a passing duplicate if
      // another test for that case failed.
      if (previous) {
        const priority: Record<Outcome, number> = {
          "FAIL": 5,
          "INCONCLUSIVE": 4,
          "NOT RUN": 3,
          "PENDING": 2,
          "PASS": 1,
        };
      
        const selectedOutcome =
          priority[outcome] > priority[previous.outcome]
            ? outcome
            : previous.outcome;
      
        cases.set(caseId, {
          outcome: selectedOutcome,
          evidence: [
            ...new Set([
              ...previous.evidence.split("; "),
              evidence,
              ...evidenceFiles,
            ]),
          ].join("; "),
          reason: [
            previous.reason,
            reason,
          ].filter(Boolean).join("; "),
        });
      
        continue;
      }
      
      cases.set(caseId, {
        outcome,
        evidence: [
          evidence,
          ...evidenceFiles,
        ].join("; "),
        reason,
      });
    }

    for (const child of suite.suites ?? []) {
      visitSuite(child, nextParents);
    }
  }

  for (const suite of report.suites ?? []) {
    visitSuite(suite);
  }

  return cases;
}

function replaceResultsTable(
  markdown: string,
  results: Map<string, CaseResult>
): string {
  const header =
    "| Case | Ground-truth structural label | Ground-truth functional equivalence | Structural-only prediction | Functional-aware prediction | Browser-test outcome | Evidence path | Error or uncertainty reason |";

  const headerIndex = markdown.indexOf(header);
  if (headerIndex === -1) {
    throw new Error(
      "Results table header not found. The Markdown file was not changed."
    );
  }

  const bodyStart = markdown.indexOf("\n", headerIndex) + 1;
  const nextSection = markdown.indexOf("\n## ", bodyStart);

  if (nextSection === -1) {
    throw new Error(
      "Could not locate the end of the results table."
    );
  }

  const tableEnd = markdown.lastIndexOf("\n", nextSection - 1);
  const oldTable = markdown.slice(bodyStart, tableEnd);
  const oldRows = oldTable.split("\n").filter(
    line => line.trim().startsWith("|")
  );

  const previous = new Map<string, string[]>();

  for (const row of oldRows) {
    const cells = row
      .split("|")
      .slice(1, -1)
      .map(cell => cell.trim());

    if (/^:?-+/.test(cells[0] ?? "")) continue;
    if (CASE_IDS.includes(cells[0])) {
      previous.set(cells[0], cells);
    }
  }

  const newRows = CASE_IDS.map(caseId => {
    const old = previous.get(caseId) ?? [
      caseId, "Pending", "Pending", "Pending",
      "Pending", "PENDING", "Pending",
      "Manual labels and test evidence not yet verified"
    ];

    const result = results.get(caseId);

    // Keep existing evidence and labels if no new result
    // for this case appears in the latest JSON report.
    if (result) {
      old[5] = result.outcome;
      old[6] = result.evidence;
      old[7] = result.reason;
    }

    return `| ${old.map(escapeCell).join(" | ")} |`;
  });

  return (
    markdown.slice(0, bodyStart) +
    [
      "|---|---|---|---|---|---|---|---|",
      ...newRows
    ].join("\n") +
    "\n" +
    markdown.slice(nextSection)
  );
}

function main() {
  if (!fs.existsSync(RESULTS_MD)) {
    throw new Error(
      `Results Markdown file not found: ${relativePath(RESULTS_MD)}`
    );
  }

  const original = fs.readFileSync(RESULTS_MD, "utf8");
  const results = readPlaywrightResults();
  const updated = replaceResultsTable(original, results);

  if (updated !== original) {
    fs.writeFileSync(RESULTS_MD, updated, "utf8");
  }

  console.log(`Updated: ${relativePath(RESULTS_MD)}`);
  console.log(`Cases with Playwright results: ${results.size}/9`);

  for (const caseId of CASE_IDS) {
    const result = results.get(caseId);
    console.log(
      `${caseId}: ${result?.outcome ?? "PENDING"}`
    );
  }

  console.log(
    "Ground truth and evaluator predictions were preserved."
  );
}

main();
