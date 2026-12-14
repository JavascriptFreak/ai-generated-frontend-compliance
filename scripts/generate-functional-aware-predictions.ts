
import fs from "node:fs";
import path from "node:path";

type StructuralPrediction = {
  caseId: string;
  prediction: "violation" | "compliant";
};

type FunctionalEvidence = {
  caseId: string;
  functionalEvidence:
    | "equivalent"
    | "not_equivalent"
    | "uncertain";
};

type FunctionalAwarePrediction = {
  caseId: string;
  structuralPrediction: StructuralPrediction["prediction"];
  functionalEvidence: FunctionalEvidence["functionalEvidence"];
  combinedClassification:
    | "structurally_compliant_behavior_preserved"
    | "structurally_compliant_behavior_failed"
    | "structurally_compliant_behavior_uncertain"
    | "structural_violation_behavior_equivalent"
    | "structural_violation_behavior_failed"
    | "structural_violation_behavior_uncertain";
  recommendedAction: string;
  rationale: string;
};

const root = process.cwd();

const structuralPath = path.join(
  root,
  "src/docs/pilot/generated/structural-only-predictions.json"
);

const evidencePath = path.join(
  root,
  "src/docs/pilot/generated/functional-evidence.json"
);

const outputPath = path.join(
  root,
  "src/docs/pilot/generated/functional-aware-predictions.json"
);

const expectedIds = Array.from(
  { length: 9 },
  (_, index) => `P${String(index + 1).padStart(2, "0")}`
);

function readJson(filePath: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing input file: ${filePath}`);
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(
      `Invalid JSON in ${filePath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

function extractRecords<T>(
  data: unknown,
  sourceName: string
): T[] {
  let records: unknown;

  if (Array.isArray(data)) {
    records = data;
  } else if (
    data !== null &&
    typeof data === "object" &&
    "predictions" in data &&
    Array.isArray(data.predictions)
  ) {
    records = data.predictions;
  } else if (
    data !== null &&
    typeof data === "object" &&
    "cases" in data &&
    Array.isArray(data.cases)
  ) {
    records = data.cases;
  } else {
    throw new Error(
      `${sourceName} must be an array or an object containing a predictions or cases array.`
    );
  }

  return records as T[];
}

function indexByCase<T extends { caseId: string }>(
  records: T[],
  sourceName: string
): Map<string, T> {
  const map = new Map<string, T>();

  for (const record of records) {
    if (
      record === null ||
      typeof record !== "object" ||
      typeof record.caseId !== "string" ||
      record.caseId.trim() === ""
    ) {
      throw new Error(
        `${sourceName} contains a record without a valid caseId.`
      );
    }

    if (map.has(record.caseId)) {
      throw new Error(
        `Duplicate case ${record.caseId} in ${sourceName}.`
      );
    }

    map.set(record.caseId, record);
  }

  return map;
}

const structuralRecords =
  extractRecords<StructuralPrediction>(
    readJson(structuralPath),
    "Structural predictions"
  );

const evidenceRecords =
  extractRecords<FunctionalEvidence>(
    readJson(evidencePath),
    "Functional evidence"
  );

const structuralById = indexByCase(
  structuralRecords,
  "Structural predictions"
);

const evidenceById = indexByCase(
  evidenceRecords,
  "Functional evidence"
);

// Require exactly P01-P09 in both input files.
for (const [name, records, index] of [
  ["Structural predictions", structuralRecords, structuralById],
  ["Functional evidence", evidenceRecords, evidenceById],
] as const) {
  if (
    records.length !== expectedIds.length ||
    index.size !== expectedIds.length
  ) {
    throw new Error(
      `${name} must contain exactly nine unique cases: P01-P09.`
    );
  }

  for (const id of expectedIds) {
    if (!index.has(id)) {
      throw new Error(`${name} is missing required case ${id}.`);
    }
  }

  for (const id of index.keys()) {
    if (!expectedIds.includes(id)) {
      throw new Error(`${name} contains unexpected case ${id}.`);
    }
  }
}

const validStructuralPredictions = [
  "violation",
  "compliant",
];

const validFunctionalEvidence = [
  "equivalent",
  "not_equivalent",
  "uncertain",
];

const results: FunctionalAwarePrediction[] =
  expectedIds.map((caseId) => {
    const structural = structuralById.get(caseId)!;
    const functional = evidenceById.get(caseId)!;

    if (
      !validStructuralPredictions.includes(
        structural.prediction
      )
    ) {
      throw new Error(
        `Invalid structural prediction for ${caseId}: ${structural.prediction}`
      );
    }

    if (
      !validFunctionalEvidence.includes(
        functional.functionalEvidence
      )
    ) {
      throw new Error(
        `Invalid functional evidence for ${caseId}: ${functional.functionalEvidence}`
      );
    }

    let combinedClassification: FunctionalAwarePrediction["combinedClassification"];
    let recommendedAction: string;
    let rationale: string;

    if (structural.prediction === "compliant") {
      switch (functional.functionalEvidence) {
        case "equivalent":
          combinedClassification = "structurally_compliant_behavior_preserved";
          recommendedAction = "No correction indicated by the tested structural and behavioral checks.";
          rationale = "The structural evaluator found no violation and the reviewed evidence supports the specified behavior.";
          break;
        case "not_equivalent":
          combinedClassification = "structurally_compliant_behavior_failed";
          recommendedAction = "Fix the demonstrated behavioral defect; reassess structural compliance separately.";
          rationale = "No structural violation was detected, but the specified behavior is not preserved. Structural compliance does not imply functional correctness.";
          break;
        case "uncertain":
          combinedClassification = "structurally_compliant_behavior_uncertain";
          recommendedAction = "Review functional evidence before deciding whether a behavior correction is needed.";
          rationale = "No structural violation was detected, but functional evidence is insufficient to determine whether required behavior was preserved.";
          break;
      }
    } else {
      switch (functional.functionalEvidence) {
        case "equivalent":
          combinedClassification = "structural_violation_behavior_equivalent";
          recommendedAction = "Do not label the implementation design-system compliant. If the Carbon component requirement is mandatory, correct the structural deviation while preserving the verified behavior; avoid unnecessary behavioral changes.";
          rationale = "A structural deviation was detected, while the tested behavior appears equivalent. Functional equivalence does not cancel an explicit design-system component requirement; it informs how safely the deviation can be corrected.";
          break;
        case "not_equivalent":
          combinedClassification = "structural_violation_behavior_failed";
          recommendedAction = "Correct the structural violation and restore the specified behavior; verify both independently.";
          rationale = "A structural deviation was detected and the specified behavior is not preserved.";
          break;
        case "uncertain":
          combinedClassification = "structural_violation_behavior_uncertain";
          recommendedAction = "Do not perform an automatic correction yet; gather functional evidence and review the structural rule.";
          rationale = "A structural deviation was detected, but functional evidence is insufficient to determine whether required behavior was preserved.";
          break;
      }
    }

    return {
      caseId,
      structuralPrediction: structural.prediction,
      functionalEvidence: functional.functionalEvidence,
      combinedClassification,
      recommendedAction,
      rationale,
    };
  });

fs.mkdirSync(path.dirname(outputPath), {
  recursive: true,
});

fs.writeFileSync(
  outputPath,
  JSON.stringify(
    {
      evaluator: "functional-equivalence-aware",
      casesEvaluated: results.length,
      decisionRule:
        "Keep structural compliance and functional behavior as separate dimensions. Functional equivalence does not erase an explicit structural design-system violation; it informs correction strategy. Uncertain functional evidence blocks automatic behavior-changing repair.",
      methodologicalNote:
        "Do not calculate design-system violation precision by relabelling a structurally non-compliant native element as compliant solely because its tested behavior is equivalent. If the thesis evaluates unnecessary or behavior-damaging corrections, define and measure that outcome separately from structural violation detection.",
      predictions: results,
    },
    null,
    2
  ) + "\n",
  "utf8"
);

console.log(`Evaluated ${results.length} cases.`);
console.log(`Saved predictions to: ${outputPath}`);

console.table(
  results.map(
    ({ caseId, structuralPrediction, functionalEvidence, combinedClassification }) => ({
      caseId,
      structuralPrediction,
      functionalEvidence,
      combinedClassification,
    })
  )
);
