import fs from "node:fs";
import path from "node:path";

type FunctionalEvidenceLabel = "equivalent" | "not_equivalent" | "uncertain";
type EvidenceRecord = {
  caseId: string;
  functionalEvidence: FunctionalEvidenceLabel;
  evidenceSource: string;
  browserTestStatus: "passed" | "failed" | "skipped" | "missing" | "ambiguous";
  rationale: string;
  scope: "specified_behaviours_tested";
};

type PlaywrightResult = {
  status?: string;
  errors?: Array<{ message?: string }>;
};
type PlaywrightTest = {
  title?: string;
  results?: PlaywrightResult[];
  status?: string;
};
type PlaywrightSpec = {
  title?: string;
  file?: string;
  tests?: PlaywrightTest[];
};
type PlaywrightSuite = {
  title?: string;
  file?: string;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
};
type PlaywrightReport = { suites?: PlaywrightSuite[] };

const ROOT = process.cwd();
const RESULTS_FILE = path.join(ROOT, "test-results/results.json");
const OUTPUT_FILE = path.join(
  ROOT,
  "src/docs/pilot/generated/functional-evidence.json",
);
const CASE_IDS = Array.from({ length: 9 }, (_, i) => `P${String(i + 1).padStart(2, "0")}`);

function caseIdFrom(text: string): string | null {
  const match = text.match(/\bP0([1-9])\b/i) ?? text.match(/\bp0([1-9])(?:[-_.]|$)/i);
  return match ? `P0${match[1]}` : null;
}

function collectTests(report: PlaywrightReport): Map<string, PlaywrightTest[]> {
  const grouped = new Map<string, PlaywrightTest[]>();
  const visit = (suite: PlaywrightSuite) => {
    for (const spec of suite.specs ?? []) {
      const id = caseIdFrom(`${spec.file ?? ""} ${spec.title ?? ""}`);
      if (!id) continue;
      grouped.set(id, [...(grouped.get(id) ?? []), ...(spec.tests ?? [])]);
    }
    for (const child of suite.suites ?? []) visit(child);
  };
  for (const suite of report.suites ?? []) visit(suite);
  return grouped;
}

function summarizeStatus(tests: PlaywrightTest[] | undefined): EvidenceRecord["browserTestStatus"] {
  if (!tests?.length) return "missing";
  const results = tests.flatMap((test) => test.results ?? []);
  if (!results.length) return "missing";
  const statuses = results.map((result) => result.status);
  if (statuses.every((status) => status === "skipped")) return "skipped";
  if (statuses.every((status) => status === "passed")) return "passed";
  if (statuses.some((status) => status === "failed" || status === "timedOut")) return "failed";
  return "ambiguous";
}

// These are explicit, reviewable judgments based on src/App.tsx, the task
// catalogue, and the assertions in tests/pilot/*.spec.ts. They are NOT inferred
// from Playwright pass/fail alone. Keep the scope limited to tested behaviours.
const reviewedEvidence: Array<{
  caseId: string;
  functionalEvidence: FunctionalEvidenceLabel;
  rationale: string;
}> = [
  { caseId: "P01", functionalEvidence: "equivalent", rationale: "The Carbon Button invokes handleSubmit; for P01 the handler sets the visible 'Button clicked!' result. The test covers visibility, enabled state, pointer activation, and keyboard activation." },
  { caseId: "P02", functionalEvidence: "equivalent", rationale: "The native button invokes the same handleSubmit handler as P01 and therefore produces the same tested observable result. This is functional equivalence for the specified behaviour, not structural compliance." },
  { caseId: "P03", functionalEvidence: "not_equivalent", rationale: "The P03 branch returns from handleSubmit without setting the message, so activation does not produce the required 'Button clicked!' result. The negative-control test explicitly verifies this defect." },
  { caseId: "P04", functionalEvidence: "equivalent", rationale: "The Carbon TextInput updates username through onChange; the test covers label, placeholder, entering a value, and clearing it." },
  { caseId: "P05", functionalEvidence: "equivalent", rationale: "The native input updates the same username state and has the specified label and placeholder. This supports equivalence with P04 for the tested input behaviour, not structural compliance." },
  { caseId: "P06", functionalEvidence: "not_equivalent", rationale: "The P06 TextInput is controlled with value='' and its onChange does not update username, so entered text is not retained. The negative-control test explicitly verifies this defect." },
  { caseId: "P07", functionalEvidence: "equivalent", rationale: "The Carbon Checkbox uses acceptedTerms as its checked state and updates it through the Carbon onChange callback; the test covers checking and unchecking." },
  { caseId: "P08", functionalEvidence: "equivalent", rationale: "The native checkbox updates acceptedTerms and supports the same checked-state transitions as P07. This is functional equivalence for the tested behaviour, not structural compliance." },
  { caseId: "P09", functionalEvidence: "not_equivalent", rationale: "The P09 Carbon Checkbox is forced to checked={false} and its onChange skips the state update, so it cannot remain checked after activation. The negative-control test explicitly verifies this defect." },
];

function main(): void {
  const expectedIds = Array.from({ length: 9 }, (_, i) => `P${String(i + 1).padStart(2, "0")}`);
  const actualIds = reviewedEvidence.map((item) => item.caseId);
  if (actualIds.length !== expectedIds.length || new Set(actualIds).size !== actualIds.length || expectedIds.some((id) => !actualIds.includes(id))) {
    throw new Error("Reviewed functional evidence must contain exactly one record for each of P01–P09.");
  }
  for (const item of reviewedEvidence) {
    if (!new Set<FunctionalEvidenceLabel>(["equivalent", "not_equivalent", "uncertain"]).has(item.functionalEvidence)) {
      throw new Error(`Invalid functional evidence label for ${item.caseId}.`);
    }
    if (!item.rationale.trim()) throw new Error(`Missing evidence rationale for ${item.caseId}.`);
  }

  let testsByCase = new Map<string, PlaywrightTest[]>();
  let resultsFresh = false;
  if (fs.existsSync(RESULTS_FILE)) {
    try {
      const report = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8")) as PlaywrightReport;
      testsByCase = collectTests(report);
      const resultTime = fs.statSync(RESULTS_FILE).mtimeMs;
      const testFiles = CASE_IDS.map((id) => path.join(ROOT, "tests/pilot", `${id.toLowerCase()}.spec.ts`));
      resultsFresh = testFiles.every((file) => fs.existsSync(file) && resultTime >= fs.statSync(file).mtimeMs);
    } catch {
      resultsFresh = false;
    }
  }

  const records = reviewedEvidence.map((item) => {
    const browserTestStatus = resultsFresh ? summarizeStatus(testsByCase.get(item.caseId)) : "ambiguous" as const;
    return {
      ...item,
      evidenceSource: "Manual source review of src/App.tsx against pilot-task-catalog.md and the case-specific Playwright assertion; browser status is supplementary.",
      browserTestStatus,
      browserResultsFresh: resultsFresh,
      scope: "specified_behaviours_tested" as const,
      groundTruthStatus: "requires_independent_review",
    };
  });

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, `${JSON.stringify(records, null, 2)}\n`, "utf8");
  console.log(`Functional evidence generated: ${path.relative(ROOT, OUTPUT_FILE)}`);
  console.table(records.map(({ caseId, functionalEvidence, browserTestStatus, browserResultsFresh }) => ({ caseId, functionalEvidence, browserTestStatus, browserResultsFresh })));
  console.log(`Cases requiring functional review: ${records.filter((item) => item.functionalEvidence === "uncertain").length}`);
  if (!resultsFresh) console.warn("Playwright results are missing or older than the current test files. Rerun npm run test:pilot; current labels are based on documented source review, not a fresh browser run.");
  console.log("These functional-evidence labels cover the behaviours specified and tested in the pilot. They do not finalize the independent thesis ground-truth labels.");
}
main();
