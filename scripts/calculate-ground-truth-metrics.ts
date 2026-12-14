import fs from "node:fs";
import path from "node:path";

const RESULTS_PATH = path.resolve("src/docs/pilot/pilot-results.md");
const auditOnly = process.argv.slice(2).includes("--audit");

type Label = "Compliant" | "Violation";
interface CaseRow {
  id: string;
  groundTruth: string;
  prediction: string;
}

function splitMarkdownRow(row: string): string[] {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "")
    .split("|").map((cell) => cell.trim());
}

function readCases(): CaseRow[] {
  if (!fs.existsSync(RESULTS_PATH)) {
    throw new Error(`Results file not found: ${RESULTS_PATH}. Run from the carbon-thesis project root.`);
  }

  const markdown = fs.readFileSync(RESULTS_PATH, "utf8");
  const rows = markdown.split(/\r?\n/);
  const headerIndex = rows.findIndex((row) => {
    if (!row.trim().startsWith("|")) return false;
    const cells = splitMarkdownRow(row).map((cell) => cell.toLowerCase());
    return cells[0] === "case"
      && cells.some((cell) => cell.includes("ground-truth structural label"))
      && cells.some((cell) => cell.includes("structural-only prediction"));
  });

  if (headerIndex < 0) {
    throw new Error(
      `Could not find the expected pilot-results table in ${RESULTS_PATH}. ` +
      "Expected columns for Case, Ground-truth structural label, and Structural-only prediction."
    );
  }

  const headers = splitMarkdownRow(rows[headerIndex]).map((cell) => cell.toLowerCase());
  const truthIndex = headers.findIndex((cell) => cell.includes("ground-truth structural label"));
  const predictionIndex = headers.findIndex((cell) => cell.includes("structural-only prediction"));
  const cases: CaseRow[] = [];

  for (const row of rows.slice(headerIndex + 1)) {
    if (!/^\|\s*P\d{2}\s*\|/.test(row)) {
      if (cases.length > 0 && row.trim() && !row.trim().startsWith("|")) break;
      continue;
    }
    const cells = splitMarkdownRow(row);
    if (cells.length !== headers.length) {
      throw new Error(`Malformed pilot-results row (${cells[0] ?? "unknown"}): expected ${headers.length} cells, got ${cells.length}.`);
    }
    cases.push({
      id: cells[0],
      groundTruth: cells[truthIndex] ?? "",
      prediction: cells[predictionIndex] ?? "",
    });
  }

  if (cases.length === 0) throw new Error(`No pilot cases found in ${RESULTS_PATH}.`);

  const seen = new Set<string>();
  for (const item of cases) {
    if (seen.has(item.id)) throw new Error(`Duplicate case ID "${item.id}" in ${RESULTS_PATH}.`);
    seen.add(item.id);
  }
  return cases;
}

function normalizeLabel(value: string): Label | null {
  const normalized = value.trim().toLowerCase().replace(/[\s_-]+/g, " ");
  if (["compliant", "non violation"].includes(normalized)) return "Compliant";
  if (["violation", "non compliant"].includes(normalized)) return "Violation";
  return null;
}

function calculateMetrics(cases: Array<{ truth: Label; prediction: Label }>) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const item of cases) {
    const actualPositive = item.truth === "Violation";
    const predictedPositive = item.prediction === "Violation";
    if (actualPositive && predictedPositive) tp++;
    else if (!actualPositive && predictedPositive) fp++;
    else if (!actualPositive && !predictedPositive) tn++;
    else fn++;
  }
  const ratio = (numerator: number, denominator: number) =>
    denominator === 0 ? null : numerator / denominator;
  return {
    TP: tp, FP: fp, TN: tn, FN: fn,
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    falsePositiveRate: ratio(fp, fp + tn),
    falseNegativeRate: ratio(fn, fn + tp),
  };
}

function printMetrics(metrics: ReturnType<typeof calculateMetrics>) {
  console.log(`TP: ${metrics.TP}`);
  console.log(`FP: ${metrics.FP}`);
  console.log(`TN: ${metrics.TN}`);
  console.log(`FN: ${metrics.FN}`);
  const percentage = (value: number | null) =>
    value === null ? "N/A (zero denominator)" : `${(value * 100).toFixed(2)}%`;
  console.log(`Precision: ${percentage(metrics.precision)}`);
  console.log(`Recall: ${percentage(metrics.recall)}`);
  console.log(`False-positive rate: ${percentage(metrics.falsePositiveRate)}`);
  console.log(`False-negative rate: ${percentage(metrics.falseNegativeRate)}`);
}

function main() {
  const cases = readCases();
  const unresolved = cases.filter((item) =>
    normalizeLabel(item.groundTruth) === null || normalizeLabel(item.prediction) === null
  );

  console.log(`Pilot cases found: ${cases.length}`);
  console.log(`Resolved cases: ${cases.length - unresolved.length}`);
  console.log(`Unresolved cases: ${unresolved.length}`);

  if (unresolved.length) {
    console.log("\nCases requiring review (metrics must not be calculated from these):");
    for (const item of unresolved) {
      console.log(`- ${item.id}: ground truth="${item.groundTruth}", prediction="${item.prediction}"`);
    }
  }

  if (auditOnly) {
    console.log("\nAudit complete. No metrics calculated.");
    return;
  }
  if (unresolved.length) {
    console.error(
      "\nERROR: Metrics were not calculated. Independently finalize each structural ground-truth label " +
      "and freeze each structural evaluator prediction in pilot-results.md. Do not replace Pending labels with guesses."
    );
    process.exitCode = 1;
    return;
  }

  const validCases = cases.map((item) => ({
    truth: normalizeLabel(item.groundTruth)!,
    prediction: normalizeLabel(item.prediction)!,
  }));
  console.log("\nStructural evaluator metrics (positive class = Violation):");
  printMetrics(calculateMetrics(validCases));
}

main();
