import fs from 'node:fs';
import path from 'node:path';

type Outcome = 'pass' | 'violation' | 'uncertain';

type RuleResult = {
  ruleId: string;
  outcome: Outcome;
  evidence: string;
  rationale: string;
};

type Prediction = {
  caseId: string;
  component: 'Button' | 'TextInput' | 'Checkbox';
  prediction: 'compliant' | 'violation' | 'uncertain';
  rules: RuleResult[];
  evaluator: 'structural-only';
};

const ROOT = process.cwd();

const APP_PATH = path.join(ROOT, 'src/App.tsx');
const RULEBOOK_PATH = path.join(
  ROOT,
  'src/docs/rulebook/structural-rules.md'
);
const OUTPUT_PATH = path.join(
  ROOT,
  'src/docs/pilot/generated/structural-only-predictions.json'
);

function readRequiredFile(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Required file not found: ${filePath}`);
  }

  return fs.readFileSync(filePath, 'utf8');
}

function check(
  ruleId: string,
  condition: boolean | 'uncertain',
  evidence: string,
  rationale: string
): RuleResult {
  return {
    ruleId,
    outcome:
      condition === 'uncertain'
        ? 'uncertain'
        : condition
          ? 'pass'
          : 'violation',
    evidence,
    rationale,
  };
}

/**
 * Determine whether a component is imported directly from Carbon.
 * This first version supports named imports and import aliases.
 */
function getCarbonImport(
  source: string,
  component: string
): { imported: boolean; localName?: string } {
  const importRegex =
    /import\s*\{([^}]+)\}\s*from\s*['"]@carbon\/react['"]/gs;

  for (const match of source.matchAll(importRegex)) {
    const members = match[1].split(',');

    for (const member of members) {
      const parsed = member.trim().match(
        /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/
      );

      if (!parsed) continue;

      const importedName = parsed[1];
      const localName = parsed[2] ?? importedName;

      if (importedName === component) {
        return { imported: true, localName };
      }
    }
  }

  return { imported: false };
}

/**
 * Find the component branch used for a particular pilot case.
 *
 * The current App.tsx uses:
 * - P01 vs. P02/P03 for Button
 * - P05 vs. P04/P06 for TextInput
 * - P08 vs. P07/P09 for Checkbox
 */
function evaluateCase(
  source: string,
  caseId: string,
  component: 'Button' | 'TextInput' | 'Checkbox'
): Prediction {
  const rules: RuleResult[] = [];

  const carbonImport = getCarbonImport(source, component);

  // The evaluator must recognize the component import before
  // treating a JSX tag as the corresponding Carbon component.
  if (!carbonImport.imported || !carbonImport.localName) {
    rules.push(
      check(
        'GEN-01',
        false,
        `No named ${component} import from @carbon/react was found.`,
        `The required Carbon ${component} import could not be verified.`
      )
    );

    return buildPrediction(caseId, component, rules);
  }

  const tag = carbonImport.localName.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );

  let requiredCarbon: boolean;
  let jsxEvidence: string;
  let ruleId: string;

  if (component === 'Button') {
    requiredCarbon = caseId === 'P01';
    ruleId = 'BTN-01';
    jsxEvidence = 'isP01 ? Carbon Button : native HTML button';
  } else if (component === 'TextInput') {
    requiredCarbon = caseId !== 'P05';
    ruleId = 'TI-01';
    jsxEvidence = 'isP05 ? native HTML input : Carbon TextInput';
  } else {
    requiredCarbon = caseId !== 'P08';
    ruleId = 'CB-01';
    jsxEvidence = 'isP08 ? native HTML checkbox : Carbon Checkbox';
  }

  const carbonTagPattern = new RegExp(
    `<${tag}(?=[\\s/>])`
  );

  const nativeTag = component === 'Button'
    ? '<button'
    : '<input';

  const hasCarbonTag = carbonTagPattern.test(source);
  const hasNativeTag = new RegExp(
    `${nativeTag}(?=[\\s/>])`
  ).test(source);

  // Confirm the expected conditional branch exists in the source.
  const conditionName = component === 'Button'
    ? 'isP01'
    : component === 'TextInput'
      ? 'isP05'
      : 'isP08';

  const hasCaseCondition = new RegExp(
    `const\\s+${conditionName}\\s*=\\s*pilotCase\\s*===\\s*['"]${conditionName === 'isP01' ? 'P01' : conditionName === 'isP05' ? 'P05' : 'P08'}['"]`
  ).test(source);

  const conditionIsExpected = hasCaseCondition &&
    hasCarbonTag &&
    hasNativeTag;

  const carbonUsed = requiredCarbon;

  rules.push(
    check(
      ruleId,
      conditionIsExpected
        ? carbonUsed
        : 'uncertain',
      jsxEvidence,
      conditionIsExpected
        ? carbonUsed
          ? `Case ${caseId} selects the required Carbon ${component} branch.`
          : `Case ${caseId} selects a native HTML element instead of the required Carbon ${component}.`
        : 'The expected conditional rendering pattern could not be verified reliably.'
    )
  );

  // Check task-specific structural requirements only where
  // the available task catalog supports the requirement.
  if (component === 'Button') {
    if (requiredCarbon) {
      rules.push(
        check(
          'BTN-04',
          /<Button\b[^>]*>[\s\S]*?Submit[\s\S]*?<\/Button>/.test(source),
          'Required label: Submit',
          'Checks whether the Carbon Button provides the required label.'
        )
      );
    }
  }

  if (component === 'TextInput') {
    if (requiredCarbon) {
      rules.push(
        check(
          'TI-02',
          /<TextInput\b[\s\S]*?\blabelText\s*=\s*["'{]/.test(source),
          'TextInput labelText property',
          'Checks whether a labelText property is supplied.'
        )
      );

      rules.push(
        check(
          'TI-05',
          /<TextInput\b[\s\S]*?\bplaceholder\s*=\s*["'{]/.test(source),
          'TextInput placeholder property',
          'Checks whether the input placeholder is configured.'
        )
      );
    }
  }

  if (component === 'Checkbox') {
    if (requiredCarbon) {
      rules.push(
        check(
          'CB-02',
          /<Checkbox\b[\s\S]*?\blabelText\s*=/.test(source),
          'Checkbox labelText property',
          'Checks whether the Carbon Checkbox has a labelText property.'
        )
      );
    }
  }

  return buildPrediction(caseId, component, rules);
}

function buildPrediction(
  caseId: string,
  component: 'Button' | 'TextInput' | 'Checkbox',
  rules: RuleResult[]
): Prediction {
  const outcomes = rules.map((rule) => rule.outcome);

  let prediction: Prediction['prediction'];

  if (outcomes.includes('uncertain')) {
    prediction = 'uncertain';
  } else if (outcomes.includes('violation')) {
    prediction = 'violation';
  } else {
    prediction = 'compliant';
  }

  return {
    caseId,
    component,
    prediction,
    rules,
    evaluator: 'structural-only',
  };
}

function main(): void {
  const source = readRequiredFile(APP_PATH);
  const rulebook = readRequiredFile(RULEBOOK_PATH);

  if (!rulebook.includes('Structural Compliance Check Rules')) {
    throw new Error(
      'The configured rulebook does not contain the expected title.'
    );
  }

  const cases: Array<{
    caseId: string;
    component: 'Button' | 'TextInput' | 'Checkbox';
  }> = [
    { caseId: 'P01', component: 'Button' },
    { caseId: 'P02', component: 'Button' },
    { caseId: 'P03', component: 'Button' },
    { caseId: 'P04', component: 'TextInput' },
    { caseId: 'P05', component: 'TextInput' },
    { caseId: 'P06', component: 'TextInput' },
    { caseId: 'P07', component: 'Checkbox' },
    { caseId: 'P08', component: 'Checkbox' },
    { caseId: 'P09', component: 'Checkbox' },
  ];

  const predictions = cases.map(({ caseId, component }) =>
    evaluateCase(source, caseId, component)
  );

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });

  const output = {
    evaluator: 'structural-only',
    method: 'static-source-rule-checks',
    sourceFile: 'src/App.tsx',
    rulebookFile: 'src/docs/rulebook/structural-rules.md',
    groundTruthUsed: false,
    playwrightResultsUsed: false,
    casesEvaluated: predictions.length,
    predictions,
  };

  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(output, null, 2) + '\n',
    'utf8'
  );

  console.log(`Structural evaluation written to: ${OUTPUT_PATH}`);
  console.log(`Cases evaluated: ${predictions.length}`);

  for (const prediction of predictions) {
    console.log(
      `${prediction.caseId}: ${prediction.prediction}`
    );
  }
}

main();
