
import fs from "node:fs";
import path from "node:path";

const RESULTS_PATH = path.resolve("src/docs/pilot/pilot-results.md");
const METRICS_OUTPUT_PATH = path.resolve(
  "src/docs/pilot/generated/pilot-metrics.json"
);
const auditOnly = process.argv.slice(2).includes("--audit");

type Label = "Compliant" | "Violation";

interface CaseRow {
  id: string;
  groundTruth: string;
  functionalEquivalence: string;
  structuralPrediction: string;
  functionalPrediction: string;
}

interface Metrics {
  TP: number;
  FP: number;
  TN: number;
  FN: number;
  precision: number | null;
  recall: number | null;
  falsePositiveRate: number | null;
  falseNegativeRate: number | null;
}

function splitMarkdownRow(row: string): string[] {
  const trimmed = row.trim();
  const cells: string[] = [];
  let current = "";
  let escaped = false;
  let backticks = 0;

  const start = trimmed.startsWith("|") ? 1 : 0;
  const end = trimmed.endsWith("|")
    ? trimmed.length - 1
    : trimmed.length;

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
      while (trimmed[i + count] === "`") count++;

      current += "`".repeat(count);

      if (backticks === 0) backticks = count;
      else if (backticks === count) backticks = 0;

      i += count - 1;
      continue;
    }

    if (char === "|" && backticks === 0) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  if (escaped) current += "\\";
  cells.push(current.trim());
  return cells;
}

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

function readCases(): CaseRow[] {
  if (!fs.existsSync(RESULTS_PATH)) {
    throw new Error(`Results file not found: ${RESULTS_PATH}`);
  }

  const rows = fs.readFileSync(RESULTS_PATH, "utf8").split(/\r?\n/);

  let headerIndex = -1;
  let headers: string[] = [];
  let indexes = {
    id: -1,
    truth: -1,
    equivalence: -1,
    structural: -1,
    functional: -1,
  };

  const findHeader = (
    headers: string[],
    alternatives: string[]
  ) => headers.findIndex((header) => alternatives.includes(header));

  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].includes("|") || isSeparatorRow(rows[i])) continue;

    const normalized = splitMarkdownRow(rows[i]).map(normalizeHeader);

    const id = findHeader(normalized, [
      "case", "case id", "pilot case", "pilot id", "id",
    ]);
    const truth = findHeader(normalized, [
      "ground truth structural label",
      "ground truth",
      "ground truth label",
      "manual ground truth",
      "structural ground truth",
    ]);
    const equivalence = findHeader(normalized, [
      "ground truth functional equivalence",
      "ground truth functional equivalence label",
      "functional equivalence",
      "functional equivalence label",
    ]);
    const structural = findHeader(normalized, [
      "structural only prediction",
      "structural prediction",
      "prediction",
      "evaluator prediction",
      "predicted label",
    ]);
    const functional = findHeader(normalized, [
      "functional aware prediction",
      "functional aware evaluator prediction",
      "functional prediction",
    ]);

    if ([id, truth, equivalence, structural, functional].every(
      (index) => index >= 0
    )) {
      headerIndex = i;
      headers = normalized;
      indexes = { id, truth, equivalence, structural, functional };
      break;
    }
  }

  if (headerIndex < 0) {
    throw new Error(
      "Could not find the results table. It must contain Case, " +
      "Ground-truth structural label, Ground-truth functional equivalence, " +
      "Structural-only prediction, and Functional-aware prediction."
    );
  }

  const cases: CaseRow[] = [];

  for (const row of rows.slice(headerIndex + 1)) {
    if (!row.trim()) {
      if (cases.length) break;
      continue;
    }

    if (isSeparatorRow(row)) continue;

    const cells = splitMarkdownRow(row);
    const id = cleanCell(cells[indexes.id] ?? "");

    if (!/^P\d{2}$/i.test(id)) {
      if (cases.length && !row.trim().startsWith("|")) break;
      continue;
    }

    if (cells.length !== headers.length) {
      throw new Error(
        `${id}: expected ${headers.length} table cells; got ${cells.length}.`
      );
    }

    cases.push({
      id: id.toUpperCase(),
      groundTruth: cleanCell(cells[indexes.truth]),
      functionalEquivalence: cleanCell(cells[indexes.equivalence]),
      structuralPrediction: cleanCell(cells[indexes.structural]),
      functionalPrediction: cleanCell(cells[indexes.functional]),
    });
  }

  if (!cases.length) throw new Error("No pilot cases found.");

  const seen = new Set<string>();
  for (const item of cases) {
    if (seen.has(item.id)) throw new Error(`Duplicate case: ${item.id}`);
    seen.add(item.id);
  }

  return cases;
}

function normalizeLabel(value: string): Label | null {
  const text = cleanCell(value)
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .trim();

  if (
    ["compliant", "compliance", "non violation", "no violation"].includes(text)
  ) return "Compliant";

  if (
    [
      "violation", "violations", "non compliant", "noncompliant",
      "not compliant", "non compliance",
    ].includes(text)
  ) return "Violation";

  return null;
}

/**
 * Converts a functional-aware result to the binary target.
 *
 * Explicitly classified equivalent alternatives count as non-violations.
 * Compound descriptions retain their structural classification.
 * Pending and uncertain results remain unresolved.
 */
function normalizeFunctionalPrediction(value: string): Label | null {
  const text = cleanCell(value)
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (
    /^(equivalent alternative|compliant|structurally compliant(?:, behavior preserved)?)$/.test(
      text
    )
  ) return "Compliant";

  if (
    /^(violation|structural violation(?:, behavior equivalent)?|non compliant|noncompliant)$/.test(
      text
    )
  ) return "Violation";

  return null;
}

function calculateMetrics(
  cases: Array<{ truth: Label; prediction: Label }>
): Metrics {
  let TP = 0, FP = 0, TN = 0, FN = 0;

  for (const item of cases) {
    const actual = item.truth === "Violation";
    const predicted = item.prediction === "Violation";

    if (actual && predicted) TP++;
    else if (!actual && predicted) FP++;
    else if (!actual && !predicted) TN++;
    else FN++;
  }

  const ratio = (n: number, d: number) => d ? n / d : null;

  return {
    TP, FP, TN, FN,
    precision: ratio(TP, TP + FP),
    recall: ratio(TP, TP + FN),
    falsePositiveRate: ratio(FP, FP + TN),
    falseNegativeRate: ratio(FN, FN + TP),
  };
}

function percent(value: number | null): string {
  return value === null ? "N/A" : `${(value * 100).toFixed(2)}%`;
}

function metricsMarkdown(
  name: string,
  eligible: number,
  excluded: number,
  metrics: Metrics
): string {
  return [
    `### ${name}`,
    "",
    `- Eligible cases: ${eligible}`,
    `- Excluded or uncertain cases: ${excluded}`,
    "",
    "| Metric | Result |",
    "|---|---:|",
    `| TP | ${metrics.TP} |`,
    `| FP | ${metrics.FP} |`,
    `| TN | ${metrics.TN} |`,
    `| FN | ${metrics.FN} |`,
    `| Precision | ${percent(metrics.precision)} |`,
    `| Recall | ${percent(metrics.recall)} |`,
    `| FPR | ${percent(metrics.falsePositiveRate)} |`,
    `| FNR | ${percent(metrics.falseNegativeRate)} |`,
  ].join("\n");
}

function updateMarkdown(
  original: string,
  structural: string,
  functional: string,
  comparison: string
): string {
  const startMarker = "## 6. Metric Results";
  const endMarker = "## 7. Comparison and Interpretation";
  const nextMarker = "## 8.";

  const start = original.indexOf(startMarker);
  if (start < 0) throw new Error("Section 6 was not found.");

  let end = original.indexOf(endMarker, start);
  if (end < 0) {
    end = original.indexOf(nextMarker, start);
  }
  if (end < 0) end = original.length;

  const section6 = [
    startMarker,
    "",
    "Metrics are calculated from resolved ground-truth labels and usable predictions.",
    "",
    structural,
    "",
    functional,
    "",
    "The functional-aware binary calculation uses the structural ground-truth target. " +
      "Equivalent alternatives are mapped to Compliant according to the declared evaluator rules.",
    "",
  ].join("\n");

  let updated = original.slice(0, start) + section6 + original.slice(end);

  const comparisonStart = updated.indexOf(endMarker);
  if (comparisonStart >= 0) {
    const following = updated.indexOf(nextMarker, comparisonStart);
    const comparisonEnd = following >= 0 ? following : updated.length;

    const section7 = [
      endMarker,
      "",
      comparison,
      "",
      "Interpret these results as preliminary because the pilot contains only nine cases.",
      "",
    ].join("\n");

    updated =
      updated.slice(0, comparisonStart) +
      section7 +
      updated.slice(comparisonEnd);
  }

  return updated;
}

function main(): void {
  const cases = readCases();

  const structuralRows: Array<{ truth: Label; prediction: Label }> = [];
  const functionalRows: Array<{ truth: Label; prediction: Label }> = [];
  const issues: string[] = [];

  for (const item of cases) {
    const truth = normalizeLabel(item.groundTruth);
    const structural = normalizeLabel(item.structuralPrediction);
    const functional = normalizeFunctionalPrediction(item.functionalPrediction);

    if (truth && structural) {
      structuralRows.push({ truth, prediction: structural });
    } else {
      issues.push(
        `${item.id}: structural evaluation unresolved ` +
        `(truth="${item.groundTruth}", prediction="${item.structuralPrediction}")`
      );
    }

    if (truth && functional) {
      functionalRows.push({ truth, prediction: functional });
    } else {
      issues.push(
        `${item.id}: functional-aware evaluation unresolved ` +
        `(truth="${item.groundTruth}", prediction="${item.functionalPrediction}")`
      );
    }
  }

  console.log(`Pilot cases: ${cases.length}`);
  console.log(`Structural eligible: ${structuralRows.length}`);
  console.log(`Functional-aware eligible: ${functionalRows.length}`);
  console.log(`Unresolved evaluations: ${issues.length}`);

  if (issues.length) {
    console.log("\nCases requiring review:");
    issues.forEach((issue) => console.log(`- ${issue}`));
  }

  if (auditOnly) {
    console.log("\nAudit complete. No files updated.");
    return;
  }

  const structuralMetrics = calculateMetrics(structuralRows);
  const functionalMetrics = calculateMetrics(functionalRows);

  const structuralSection = metricsMarkdown(
    "Structural-only baseline",
    structuralRows.length,
    cases.length - structuralRows.length,
    structuralMetrics
  );

  const functionalSection = metricsMarkdown(
    "Functional-aware approach",
    functionalRows.length,
    cases.length - functionalRows.length,
    functionalMetrics
  );

  const delta =
    structuralMetrics.falsePositiveRate !== null &&
    functionalMetrics.falsePositiveRate !== null
      ? structuralMetrics.falsePositiveRate -
        functionalMetrics.falsePositiveRate
      : null;

  const comparison = [
    `- Structural-only false positives: ${structuralMetrics.FP}`,
    `- Functional-aware false positives: ${functionalMetrics.FP}`,
    `- Absolute FPR difference (baseline − functional-aware): ${percent(delta)}`,
    `- Structural-only recall: ${percent(structuralMetrics.recall)}`,
    `- Functional-aware recall: ${percent(functionalMetrics.recall)}`,
    "",
    delta === null
      ? "FPR comparison is unavailable because at least one evaluator has a zero denominator."
      : delta > 0
        ? "The functional-aware approach has a lower observed FPR on its eligible cases."
        : delta < 0
          ? "The functional-aware approach has a higher observed FPR on its eligible cases."
          : "Both approaches have the same observed FPR.",
    "",
    "Check that both evaluators use comparable eligible cases before interpreting differences.",
  ].join("\n");

  const markdown = fs.readFileSync(RESULTS_PATH, "utf8");
  const updated = updateMarkdown(
    markdown,
    structuralSection,
    functionalSection,
    comparison
  );

  fs.mkdirSync(path.dirname(METRICS_OUTPUT_PATH), { recursive: true });

  fs.writeFileSync(RESULTS_PATH, updated, "utf8");
  fs.writeFileSync(
    METRICS_OUTPUT_PATH,
    JSON.stringify({
      totalCases: cases.length,
      structural: {
        eligibleCases: structuralRows.length,
        excludedCases: cases.length - structuralRows.length,
        positiveClass: "Violation",
        ...structuralMetrics,
      },
      functionalAware: {
        eligibleCases: functionalRows.length,
        excludedCases: cases.length - functionalRows.length,
        positiveClass: "Violation",
        ...functionalMetrics,
      },
      unresolvedEvaluations: issues,
      calculatedAt: new Date().toISOString(),
    }, null, 2) + "\n",
    "utf8"
  );

  console.log("\nStructural-only metrics:");
  console.log(structuralSection);
  console.log("\nFunctional-aware metrics:");
  console.log(functionalSection);
  console.log(`\nMarkdown updated: ${RESULTS_PATH}`);
  console.log(`JSON updated: ${METRICS_OUTPUT_PATH}`);
}

main();
