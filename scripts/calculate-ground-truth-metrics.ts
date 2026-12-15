import fs from "node:fs";
import path from "node:path";

const RESULTS_PATH = path.resolve("src/docs/pilot/pilot-results.md");
const METRICS_OUTPUT_PATH = path.resolve(
  "src/docs/pilot/generated/structural-metrics.json"
);
const auditOnly = process.argv.slice(2).includes("--audit");

type Label = "Compliant" | "Violation";

interface CaseRow {
  id: string;
  groundTruth: string;
  prediction: string;
}

/**
 * Splits a Markdown table row without splitting pipes inside
 * inline code or escaped pipes.
 */
function splitMarkdownRow(row: string): string[] {
  const trimmed = row.trim();
  const cells: string[] = [];
  let current = "";
  let escaped = false;
  let backtickCount = 0;

  const start = trimmed.startsWith("|") ? 1 : 0;
  const end = trimmed.endsWith("|") ? trimmed.length - 1 : trimmed.length;

  for (let i = start; i < end; i++) {
    const char = trimmed[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      current += char;
      escaped = true;
      continue;
    }

    if (char === "`") {
      let count = 1;

      while (trimmed[i + count] === "`") {
        count++;
      }

      current += "`".repeat(count);

      if (backtickCount === 0) {
        backtickCount = count;
      } else if (backtickCount === count) {
        backtickCount = 0;
      }

      i += count - 1;
      continue;
    }

    if (char === "|" && backtickCount === 0) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  if (escaped) {
    current += "\\";
  }

  cells.push(current.trim());
  return cells;
}

/**
 * Normalizes header names so punctuation and capitalization
 * differences do not prevent matching.
 */
function normalizeHeader(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function cleanCell(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\*\*/g, "")
    .replace(/[*_~]/g, "")
    .replace(/`/g, "")
    .trim();
}

function isSeparatorRow(row: string): boolean {
  return /^\|?[\s|:-]+\|?$/.test(row.trim());
}

/**
 * Reads the pilot table using the actual header positions.
 */
function readCases(): CaseRow[] {
  if (!fs.existsSync(RESULTS_PATH)) {
    throw new Error(
      `Results file not found: ${RESULTS_PATH}. ` +
        "Run this script from the carbon-thesis project root."
    );
  }

  const markdown = fs.readFileSync(RESULTS_PATH, "utf8");
  const rows = markdown.split(/\r?\n/);

  let headerIndex = -1;
  let headers: string[] = [];
  let caseIndex = -1;
  let truthIndex = -1;
  let predictionIndex = -1;

  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].includes("|")) continue;
    if (isSeparatorRow(rows[i])) continue;

    const cells = splitMarkdownRow(rows[i]);
    const normalized = cells.map(normalizeHeader);

    const foundCase = normalized.findIndex((cell) =>
      ["case", "case id", "pilot case", "pilot id", "id"].includes(cell)
    );

    const foundTruth = normalized.findIndex((cell) =>
      [
        "ground truth structural label",
        "ground truth",
        "ground truth label",
        "manual ground truth",
        "structural ground truth",
      ].includes(cell)
    );

    const foundPrediction = normalized.findIndex((cell) =>
      [
        "structural only prediction",
        "structural prediction",
        "prediction",
        "evaluator prediction",
        "predicted label",
      ].includes(cell)
    );

    if (foundCase >= 0 && foundTruth >= 0 && foundPrediction >= 0) {
      headerIndex = i;
      headers = normalized;
      caseIndex = foundCase;
      truthIndex = foundTruth;
      predictionIndex = foundPrediction;
      break;
    }
  }

  if (headerIndex < 0) {
    throw new Error(
      `Could not find the expected pilot-results table in ${RESULTS_PATH}. ` +
        "Expected Case, Ground-truth structural label, and " +
        "Structural-only prediction columns."
    );
  }

  const cases: CaseRow[] = [];

  for (const row of rows.slice(headerIndex + 1)) {
    if (!row.trim()) {
      if (cases.length > 0) break;
      continue;
    }

    if (isSeparatorRow(row)) continue;

    // Ignore non-case rows before the first case, but stop at the
    // next section or table after the pilot cases have started.
    const cells = splitMarkdownRow(row);
    const id = cleanCell(cells[caseIndex] ?? "");

    if (!/^P\d{2}$/i.test(id)) {
      if (cases.length > 0 && !row.trim().startsWith("|")) break;
      continue;
    }

    if (cells.length !== headers.length) {
      throw new Error(
        `Malformed pilot-results row (${id}): expected ` +
          `${headers.length} cells, got ${cells.length}.`
      );
    }

    cases.push({
      id: id.toUpperCase(),
      groundTruth: cleanCell(cells[truthIndex] ?? ""),
      prediction: cleanCell(cells[predictionIndex] ?? ""),
    });
  }

  if (cases.length === 0) {
    throw new Error(`No pilot cases found in ${RESULTS_PATH}.`);
  }

  const seen = new Set<string>();

  for (const item of cases) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate case ID "${item.id}" in ${RESULTS_PATH}.`);
    }

    seen.add(item.id);
  }

  return cases;
}

/**
 * Canonical labels:
 *   Compliant                    -> Compliant
 *   Violation                    -> Violation
 *   Non-compliant                -> Violation
 *   non_compliant                -> Violation
 *
 * Pending, Provisional, blank, and unknown labels remain unresolved.
 */
function normalizeLabel(value: string): Label | null {
  const normalized = cleanCell(value)
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .trim();

  if (
    ["compliant", "compliance", "non violation", "no violation"].includes(
      normalized
    )
  ) {
    return "Compliant";
  }

  if (
    [
      "violation",
      "violations",
      "non compliant",
      "noncompliant",
      "not compliant",
      "non compliance",
    ].includes(normalized)
  ) {
    return "Violation";
  }

  return null;
}

function calculateMetrics(cases: Array<{ truth: Label; prediction: Label }>) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const item of cases) {
    const actualPositive = item.truth === "Violation";
    const predictedPositive = item.prediction === "Violation";

    if (actualPositive && predictedPositive) {
      tp++;
    } else if (!actualPositive && predictedPositive) {
      fp++;
    } else if (!actualPositive && !predictedPositive) {
      tn++;
    } else {
      fn++;
    }
  }

  const ratio = (numerator: number, denominator: number) =>
    denominator === 0 ? null : numerator / denominator;

  return {
    TP: tp,
    FP: fp,
    TN: tn,
    FN: fn,
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    falsePositiveRate: ratio(fp, fp + tn),
    falseNegativeRate: ratio(fn, fn + tp),
  };
}

function printMetrics(metrics: ReturnType<typeof calculateMetrics>): void {
  const percentage = (value: number | null) =>
    value === null ? "N/A (zero denominator)" : `${(value * 100).toFixed(2)}%`;

  console.log(`TP: ${metrics.TP}`);
  console.log(`FP: ${metrics.FP}`);
  console.log(`TN: ${metrics.TN}`);
  console.log(`FN: ${metrics.FN}`);
  console.log(`Precision: ${percentage(metrics.precision)}`);
  console.log(`Recall: ${percentage(metrics.recall)}`);
  console.log(`False-positive rate: ${percentage(metrics.falsePositiveRate)}`);
  console.log(`False-negative rate: ${percentage(metrics.falseNegativeRate)}`);
}


function main(): void {
  const cases = readCases();

  const unresolved = cases.filter(
    (item) =>
      normalizeLabel(item.groundTruth) === null ||
      normalizeLabel(item.prediction) === null,
  );

  console.log(`Pilot cases found: ${cases.length}`);
  console.log(`Resolved cases: ${cases.length - unresolved.length}`);
  console.log(`Unresolved cases: ${unresolved.length}`);

  if (unresolved.length > 0) {
    console.log("\nCases requiring review:");

    for (const item of unresolved) {
      console.log(
        `- ${item.id}: ground truth="${item.groundTruth}", ` +
          `prediction="${item.prediction}"`,
      );
    }
  }

  if (auditOnly) {
    console.log("\nAudit complete. No metrics calculated.");
    return;
  }

  if (unresolved.length > 0) {
    console.error(
      "\nERROR: Metrics were not calculated. Independently finalize " +
        "each structural ground-truth label and evaluator prediction " +
        "in pilot-results.md. Do not replace Pending or Provisional " +
        "labels with guesses.",
    );

    process.exitCode = 1;
    return;
  }

  const validCases = cases.map((item) => ({
    truth: normalizeLabel(item.groundTruth)!,
    prediction: normalizeLabel(item.prediction)!,
  }));

  const metrics = calculateMetrics(validCases);

  const output = {
    totalCases: cases.length,
    resolvedCases: validCases.length,
    unresolvedCases: 0,
    positiveClass: "Violation",
    ...metrics,
    calculatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(METRICS_OUTPUT_PATH), {
    recursive: true,
  });

  fs.writeFileSync(
    METRICS_OUTPUT_PATH,
    JSON.stringify(output, null, 2) + "\n",
    "utf8",
  );

  console.log(
    "\nStructural evaluator metrics (positive class = Violation):",
  );

  printMetrics(metrics);

  console.log(`\nMetrics JSON updated: ${METRICS_OUTPUT_PATH}`);
}

main();

