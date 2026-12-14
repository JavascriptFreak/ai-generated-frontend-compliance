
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
  prediction: "violation" | "compliant" | "uncertain";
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

    let prediction: FunctionalAwarePrediction["prediction"];
    let rationale: string;

    if (structural.prediction === "compliant") {
      prediction = "compliant";
      rationale =
        "No structural violation was detected by the structural-only evaluator.";
    } else {
      switch (functional.functionalEvidence) {
        case "equivalent":
          prediction = "compliant";
          rationale =
            "A structural deviation was detected, but independent " +
            "functional evidence supports equivalent required behavior. " +
            "The deviation is not classified as a genuine violation " +
            "under the functional-equivalence-aware decision rule.";
          break;

        case "not_equivalent":
          prediction = "violation";
          rationale =
            "A structural deviation was detected, and independent " +
            "functional evidence indicates that required behavior " +
            "was not preserved.";
          break;

        case "uncertain":
          prediction = "uncertain";
          rationale =
            "A structural deviation was detected, but functional " +
            "evidence is insufficient to determine whether required " +
            "behavior was preserved.";
          break;
      }
    }

    return {
      caseId,
      structuralPrediction: structural.prediction,
      functionalEvidence: functional.functionalEvidence,
      prediction,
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
        "Structural compliance remains compliant. A structural violation is " +
        "reclassified as compliant when functional evidence is equivalent, " +
        "remains a violation when behavior is not equivalent, and is " +
        "uncertain when functional evidence is uncertain.",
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
    ({ caseId, structuralPrediction, functionalEvidence, prediction }) => ({
      caseId,
      structuralPrediction,
      functionalEvidence,
      prediction,
    })
  )
);
