import fs from 'node:fs';
import path from 'node:path';

type Component = 'Button' | 'TextInput' | 'Checkbox';
type Outcome = 'pass' | 'violation' | 'uncertain';

type RuleResult = {
  ruleId: string;
  outcome: Outcome;
  evidence: string;
  rationale: string;
};

type Prediction = {
  caseId: string;
  component: Component;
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

const CASES: Array<{
  caseId: string;
  component: Component;
  carbonRequired: boolean;
}> = [
  { caseId: 'P01', component: 'Button', carbonRequired: true },
  { caseId: 'P02', component: 'Button', carbonRequired: true },
  { caseId: 'P03', component: 'Button', carbonRequired: true },
  { caseId: 'P04', component: 'TextInput', carbonRequired: true },
  { caseId: 'P05', component: 'TextInput', carbonRequired: true },
  { caseId: 'P06', component: 'TextInput', carbonRequired: true },
  { caseId: 'P07', component: 'Checkbox', carbonRequired: true },
  { caseId: 'P08', component: 'Checkbox', carbonRequired: true },
  { caseId: 'P09', component: 'Checkbox', carbonRequired: true },
];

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
 * Extract one case from the renderControl() switch.
 * A case ends at the next case label or default label.
 */
function getCaseBranch(
  source: string,
  caseId: string
): string | null {
  const escapedId = caseId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const startPattern = new RegExp(
    `case\\s+['"]${escapedId}['"]\\s*:`
  );

  const start = startPattern.exec(source);

  if (!start) {
    return null;
  }

  const branchStart = start.index + start[0].length;
  const remainder = source.slice(branchStart);

  const nextCasePattern =
    /\bcase\s+['"][A-Z]\d+['"]\s*:|\bdefault\s*:/;

  const nextCase = nextCasePattern.exec(remainder);
  const branchEnd = nextCase
    ? branchStart + nextCase.index
    : source.length;

  return source.slice(branchStart, branchEnd);
}

/**
 * Check whether a component is imported from @carbon/react.
 * Supports named imports and aliases.
 */
function getCarbonImport(
  source: string,
  component: Component
): string | null {
  const importPattern =
    /import\s*\{([^}]+)\}\s*from\s*['"]@carbon\/react['"]/gs;

  for (const match of source.matchAll(importPattern)) {
    for (const member of match[1].split(',')) {
      const parsed = member.trim().match(
        /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/
      );

      if (parsed?.[1] === component) {
        return parsed[2] ?? parsed[1];
      }
    }
  }

  return null;
}

function buildPrediction(
  caseId: string,
  component: Component,
  rules: RuleResult[]
): Prediction {
  const outcomes = rules.map((rule) => rule.outcome);

  // A confirmed structural violation takes precedence over
  // an unrelated rule that could not be evaluated.
  const prediction: Prediction['prediction'] =
    outcomes.includes('violation')
      ? 'violation'
      : outcomes.includes('uncertain')
        ? 'uncertain'
        : 'compliant';

  return {
    caseId,
    component,
    prediction,
    rules,
    evaluator: 'structural-only',
  };
}

function evaluateCase(
  source: string,
  caseId: string,
  component: Component,
  carbonRequired: boolean
): Prediction {
  const rules: RuleResult[] = [];
  const branch = getCaseBranch(source, caseId);

  if (branch === null) {
    rules.push(
      check(
        'GEN-01',
        'uncertain',
        `No switch branch found for ${caseId}.`,
        'The implementation branch could not be isolated.'
      )
    );

    return buildPrediction(caseId, component, rules);
  }

  const carbonTag = getCarbonImport(source, component);

  if (!carbonTag) {
    rules.push(
      check(
        'GEN-02',
        'uncertain',
        `No named ${component} import from @carbon/react was found.`,
        'The Carbon component identity could not be verified.'
      )
    );

    return buildPrediction(caseId, component, rules);
  }

  const escapedTag = carbonTag.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );

  const carbonPattern = new RegExp(
    `<${escapedTag}(?=[\\s/>])`
  );

  const nativeTag = component === 'Button'
    ? /\<button(?=[\s/>])/
    : /\<input(?=[\s/>])/;

  const hasCarbon = carbonPattern.test(branch);
  const hasNative = nativeTag.test(branch);

  rules.push(
    check(
      `${component === 'Button' ? 'BTN' : component === 'TextInput' ? 'TI' : 'CB'}-01`,
      carbonRequired ? hasCarbon : !hasCarbon,
      hasCarbon
        ? `Carbon ${component} appears in ${caseId}.`
        : hasNative
          ? `Native HTML control appears in ${caseId}.`
          : `Neither the expected Carbon ${component} nor its native counterpart was detected.`,
      carbonRequired
        ? hasCarbon
          ? `The required Carbon ${component} is used in this case.`
          : `This case requires Carbon ${component}, but its branch does not contain it.`
        : hasCarbon
          ? `This case was expected not to use Carbon ${component}.`
          : 'The branch does not use the Carbon component.'
    )
  );

  // A required Carbon component must actually appear in the branch
  // before its component-specific properties can be evaluated.
  if (!hasCarbon) {
    if (!hasNative) {
      rules.push(
        check(
          'GEN-03',
          'uncertain',
          branch.trim().slice(0, 180) || '(empty branch)',
          'The expected control could not be identified in this branch.'
        )
      );
    }

    return buildPrediction(caseId, component, rules);
  }

  if (component === 'Button') {
    rules.push(
      check(
        'BTN-04',
        new RegExp(
          `<${escapedTag}\\b[^>]*>[\\s\\S]*?Submit[\\s\\S]*?<\\/${escapedTag}\\s*>`
        ).test(branch),
        'Expected label: Submit',
        'Checks whether the Carbon Button provides the required Submit label.'
      )
    );
  }

  if (component === 'TextInput') {
    rules.push(
      check(
        'TI-02',
        new RegExp(
          `<${escapedTag}\\b[^>]*\\blabelText\\s*=`
        ).test(branch),
        'TextInput labelText property',
        'Checks whether the Carbon TextInput has a labelText property.'
      )
    );

    rules.push(
      check(
        'TI-05',
        new RegExp(
          `<${escapedTag}\\b[^>]*\\bplaceholder\\s*=`
        ).test(branch),
        'TextInput placeholder property',
        'Checks whether the Carbon TextInput has a placeholder property.'
      )
    );
  }

  if (component === 'Checkbox') {
    rules.push(
      check(
        'CB-02',
        new RegExp(
          `<${escapedTag}\\b[^>]*\\blabelText\\s*=`
        ).test(branch),
        'Checkbox labelText property',
        'Checks whether the Carbon Checkbox has a labelText property.'
      )
    );
  }

  return buildPrediction(caseId, component, rules);
}

function main(): void {
  const source = readRequiredFile(APP_PATH);
  const rulebook = readRequiredFile(RULEBOOK_PATH);

  if (!rulebook.includes('Structural Compliance Check Rules')) {
    throw new Error(
      'The configured rulebook does not contain the expected title.'
    );
  }

  const predictions = CASES.map(
    ({ caseId, component, carbonRequired }) =>
      evaluateCase(source, caseId, component, carbonRequired)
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
    console.log(`${prediction.caseId}: ${prediction.prediction}`);

    for (const rule of prediction.rules) {
      console.log(`  ${rule.ruleId}: ${rule.outcome}`);
    }
  }
}

main();
