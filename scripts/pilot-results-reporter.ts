import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RESULTS_MD = path.join(ROOT, "src/docs/pilot/pilot-results.md");
const PLAYWRIGHT_JSON = path.join(ROOT, "test-results/results.json");

 type Outcome = "PASS" | "FAIL" | "INCONCLUSIVE" | "NOT RUN" | "PENDING";

type CaseResult = {
  outcome: Outcome;
  evidence: string;
  reason: string;
};

const CASE_IDS = Array.from({ length: 9 }, (_, i) => `P${String(i + 1).padStart(2, "0")}`);

function relativePath(filePath: string): string {
  return path.relative(ROOT, filePath).split(path.sep).join("/");
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/[\r\n]+/g, " ");
}

function splitMarkdownRow(line: string): string[] {
  let value = line.trim();
  if (value.startsWith("|")) value = value.slice(1);
  if (value.endsWith("|")) value = value.slice(0, -1);
  // Table cells in this report do not contain unescaped pipe characters.
  return value.split("|").map(cell => cell.trim());
}

function findCaseId(title: string, filePath?: string): string | null {
  if (filePath) {
    const fileMatch = filePath.match(/(?:^|[/\\])p0([1-9])(?:[-_.]|$)/i);
    if (fileMatch) return `P0${fileMatch[1]}`;
  }
  const caseMatch = title.match(/\bP0([1-9])\b/i);
  if (caseMatch) return `P0${caseMatch[1]}`;
  const taskMatch = title.match(/\bT0([1-9])\b/i);
  if (taskMatch) return `P0${taskMatch[1]}`;
  return null;
}

function readPlaywrightResults(): Map<string, CaseResult> {
  const cases = new Map<string, CaseResult>();
  if (!fs.existsSync(PLAYWRIGHT_JSON)) {
    console.warn(`Playwright results not found: ${relativePath(PLAYWRIGHT_JSON)}`);
    return cases;
  }

  const report = JSON.parse(fs.readFileSync(PLAYWRIGHT_JSON, "utf8"));

  function visitSuite(suite: any, parents: string[] = []): void {
    const nextParents = suite.title ? [...parents, suite.title] : parents;
    for (const spec of suite.specs ?? []) {
      const title = [...nextParents, spec.title ?? ""].join(" ");
      const caseId = findCaseId(title, spec.file);
      if (!caseId) continue;

      const tests = spec.tests ?? [];
      const resultEntries = tests.flatMap((test: any) => test.results ?? []);
      if (resultEntries.length === 0) continue;

      const statuses: string[] = resultEntries.map((result: any) => result.status);
      const errors = resultEntries
        .flatMap((result: any) => result.errors ?? [])
        .map((error: any) => typeof error.message === "string" ? error.message : "")
        .filter(Boolean);
      const failed = statuses.some(status => status === "failed" || status === "timedOut");
      const skipped = statuses.every(status => status === "skipped");
      const passed = statuses.every(status => status === "passed");
      const outcome: Outcome = skipped ? "NOT RUN" : failed ? "FAIL" : passed ? "PASS" : "INCONCLUSIVE";
      const evidence = relativePath(PLAYWRIGHT_JSON);
      const reason = failed
        ? errors.join("; ") || "Playwright test failed or timed out; inspect detailed test output."
        : skipped
          ? "Test was skipped and did not execute."
          : passed
            ? "All recorded Playwright assertions passed."
            : "Execution did not establish a conclusive outcome.";

      const previous = cases.get(caseId);
      if (previous) {
        // A failure takes precedence over a pass if duplicate tests map to one case.
        const priority: Record<Outcome, number> = {
          FAIL: 5, INCONCLUSIVE: 4, "NOT RUN": 3, PENDING: 2, PASS: 1,
        };
        const selectedOutcome = priority[outcome] > priority[previous.outcome]
          ? outcome
          : previous.outcome;
        cases.set(caseId, {
          outcome: selectedOutcome,
          evidence: [...new Set([...previous.evidence.split("; "), evidence])].join("; "),
          reason: [...new Set([previous.reason, reason])].join("; "),
        });
      } else {
        cases.set(caseId, { outcome, evidence, reason });
      }
    }
    for (const child of suite.suites ?? []) visitSuite(child, nextParents);
  }

  for (const suite of report.suites ?? []) visitSuite(suite);
  return cases;
}

function replaceResultsTable(markdown: string, results: Map<string, CaseResult>): string {
  const lines = markdown.split(/\r?\n/);
  const headerIndex = lines.findIndex(line => {
    if (!line.trim().startsWith("|")) return false;
    const headers = splitMarkdownRow(line).map(cell => cell.toLowerCase());
    return headers[0] === "case"
      && headers.some(cell => cell.includes("ground-truth structural label"))
      && headers.some(cell => cell.includes("ground-truth functional label"))
      && headers.some(cell => cell.includes("browser test status"));
  });

  if (headerIndex === -1) {
    const candidates = lines.filter(line => line.trim().startsWith("|") && /case/i.test(line));
    throw new Error(
      `Could not locate the seven-column pilot results table header. Headers found:\n${candidates.join("\n") || "(none)"}. The Markdown file was not changed.`
    );
  }

  const headerCells = splitMarkdownRow(lines[headerIndex]);
  if (headerCells.length !== 7) {
    throw new Error(`Expected the current seven-column results table, found ${headerCells.length} columns. The Markdown file was not changed.`);
  }

  const separatorIndex = headerIndex + 1;
  if (separatorIndex >= lines.length || !/^\s*\|?\s*:?-{3,}/.test(lines[separatorIndex])) {
    throw new Error("Could not locate the Markdown table separator row. The Markdown file was not changed.");
  }

  let tableEnd = separatorIndex + 1;
  while (tableEnd < lines.length && lines[tableEnd].trim().startsWith("|")) tableEnd++;

  const existingRows = new Map<string, string[]>();
  for (const line of lines.slice(separatorIndex + 1, tableEnd)) {
    const cells = splitMarkdownRow(line);
    if (cells.length === 7 && CASE_IDS.includes(cells[0])) existingRows.set(cells[0], cells);
  }

  const newRows = CASE_IDS.map(caseId => {
    const cells = existingRows.get(caseId) ?? [
      caseId, "Pending independent review", "Pending independent review",
      "Pending", "Pending", "Pending", "PENDING",
    ];
    const result = results.get(caseId);
    // This table has one browser column only. Preserve the ground truth,
    // source-review evidence, and combined classification in columns 2–6.
    if (result) cells[6] = result.outcome;
    return `| ${cells.map(escapeCell).join(" | ")} |`;
  });

  const output = [
    ...lines.slice(0, headerIndex + 1),
    lines[separatorIndex],
    ...newRows,
    ...lines.slice(tableEnd),
  ];
  return output.join("\n");
}

function main(): void {
  if (!fs.existsSync(RESULTS_MD)) {
    throw new Error(`Results Markdown file not found: ${relativePath(RESULTS_MD)}`);
  }
  const original = fs.readFileSync(RESULTS_MD, "utf8");
  const results = readPlaywrightResults();
  const updated = replaceResultsTable(original, results);
  if (updated !== original) fs.writeFileSync(RESULTS_MD, updated, "utf8");

  console.log(`Updated: ${relativePath(RESULTS_MD)}`);
  console.log(`Cases with Playwright results: ${results.size}/9`);
  for (const caseId of CASE_IDS) console.log(`${caseId}: ${results.get(caseId)?.outcome ?? "PENDING"}`);
  console.log("Ground-truth labels, source-review evidence, and combined classifications were preserved.");
  console.log("Note: a Playwright PASS/FAIL is a test outcome, not the ground-truth functional-equivalence label.");
}

main();
