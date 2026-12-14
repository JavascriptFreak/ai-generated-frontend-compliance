
import fs from "node:fs";
import path from "node:path";

type FunctionalEvidenceLabel =
  | "equivalent"
  | "not_equivalent"
  | "uncertain";

type FunctionalEvidenceRecord = {
  caseId: string;
  functionalEvidence: FunctionalEvidenceLabel;
};

// Project paths
const OUTPUT_DIR = path.resolve(
  "src/docs/pilot/generated"
);

const OUTPUT_FILE = path.join(
  OUTPUT_DIR,
  "functional-evidence.json"
);

// Exactly the nine pilot cases in the thesis experiment.
// Change a label from "uncertain" only after manual verification.
const reviewedEvidence: FunctionalEvidenceRecord[] = [
  { caseId: "P01", functionalEvidence: "uncertain" },
  { caseId: "P02", functionalEvidence: "uncertain" },
  { caseId: "P03", functionalEvidence: "uncertain" },
  { caseId: "P04", functionalEvidence: "uncertain" },
  { caseId: "P05", functionalEvidence: "uncertain" },
  { caseId: "P06", functionalEvidence: "uncertain" },
  { caseId: "P07", functionalEvidence: "uncertain" },
  { caseId: "P08", functionalEvidence: "uncertain" },
  { caseId: "P09", functionalEvidence: "uncertain" },
];

const validLabels = new Set<FunctionalEvidenceLabel>([
  "equivalent",
  "not_equivalent",
  "uncertain",
]);

function validateEvidence(): void {
  const expectedCaseIds = Array.from(
    { length: 9 },
    (_, index) => `P${String(index + 1).padStart(2, "0")}`
  );

  const actualCaseIds = reviewedEvidence.map(
    (record) => record.caseId
  );

  if (
    new Set(actualCaseIds).size !== actualCaseIds.length
  ) {
    throw new Error("Duplicate case IDs found.");
  }

  if (
    expectedCaseIds.some(
      (caseId) => !actualCaseIds.includes(caseId)
    ) ||
    actualCaseIds.length !== expectedCaseIds.length
  ) {
    throw new Error(
      "Evidence must contain exactly P01–P09."
    );
  }

  for (const record of reviewedEvidence) {
    if (!validLabels.has(record.functionalEvidence)) {
      throw new Error(
        `Invalid functional evidence for ${record.caseId}`
      );
    }
  }
}

function main(): void {
  validateEvidence();

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(reviewedEvidence, null, 2) + "\n",
    "utf8"
  );

  console.log("Functional evidence generated.");
  console.log(`Output: ${OUTPUT_FILE}`);
  console.log(`Cases: ${reviewedEvidence.length}`);
  console.log(
    "Cases requiring review:",
    reviewedEvidence.filter(
      (record) => record.functionalEvidence === "uncertain"
    ).length
  );
}

main();
