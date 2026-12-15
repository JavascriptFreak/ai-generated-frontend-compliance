# AI-Generated Frontend Compliance Evaluation

A research prototype for evaluating design-system compliance in AI-generated frontend code using **React, TypeScript, Vite, IBM Carbon React, and Playwright**.

The project investigates whether incorporating functional-equivalence evidence into structural compliance evaluation can reduce false-positive design-system violation detections.

## Research Objective

The prototype compares two approaches:

1. **Structural-only baseline:** Evaluates frontend implementations against predefined design-system rules.
2. **Functional-aware approach:** Combines structural compliance findings with functional-equivalence evidence to distinguish genuine design-system violations from structurally different implementations that preserve the required behavior.

The initial pilot experiment evaluates three IBM Carbon React components:

- Button
- TextInput
- Checkbox

The pilot contains nine test cases and serves as an initial validation of the experimental workflow and evaluation methodology.

## Technology Stack

- React
- TypeScript
- Vite
- IBM Carbon React (`@carbon/react`)
- Playwright for browser-based functional testing
- Node.js and TypeScript for experiment automation

## Prerequisites

Install Node.js and npm. Use a Node.js version compatible with the project's dependencies.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/JavascriptFreak/ai-generated-frontend-compliance.git
cd ai-generated-frontend-compliance
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright browsers

If the required browser has not already been installed, run:

```bash
npx playwright install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal, typically:

`http://localhost:5173`

Keep the development server running while executing browser tests if the Playwright configuration does not start it automatically.

## Running the Pilot Experiment

The experiment consists of preparing the pilot cases, running the application and browser tests, collecting functional evidence, reviewing ground truth, generating predictions, and calculating evaluation metrics.

### Step 1: Inspect available commands

List the npm scripts configured in `package.json`:

```bash
npm run
```

This helps identify the available application, test, and experiment commands.

### Step 2: Run the browser tests

Run the Playwright test suite:

```bash
npx playwright test
```

Run tests with detailed terminal output:

```bash
npx playwright test --reporter=list
```

Run an individual pilot test:

```bash
npx playwright test tests/pilot/p01.spec.ts
```

The repository also contains generated tests under `tests/generated/`. Check `playwright.config.ts` to confirm which test directories are included in the configured suite.

### Step 3: Review browser-test results

Open the HTML report:

```bash
npx playwright show-report
```

Playwright results provide evidence about whether the tested interactions and expected behaviors work. A passed browser test does not, by itself, prove design-system compliance or functional equivalence across all required behaviors.

### Step 4: Generate functional evidence

The experiment includes a script for collecting or generating functional evidence from the pilot test results.

```bash
npx tsx scripts/generate-functional-evidence.ts
```

Review the generated evidence and confirm that each case has an appropriate status, evidence source, and rationale.

### Step 5: Generate functional-aware predictions

Generate predictions using the functional-aware evaluation approach:

```bash
npx tsx scripts/generate-functional-aware-predictions.ts
```

These predictions combine structural findings with functional evidence according to the implemented evaluation rules.

### Step 6: Review ground truth

Before calculating metrics, independently review the ground-truth labels for all nine pilot cases.

Ground truth should distinguish between:

- **Compliant:** The implementation satisfies the applicable design-system requirements.
- **Violation:** The implementation violates the applicable design-system requirements.

Functional equivalence should be recorded separately where required by the experimental protocol. Browser-test outcomes must not automatically be treated as ground-truth compliance labels.

Resolve pending or uncertain labels before interpreting the final metrics.

### Step 7: Calculate evaluation metrics

Calculate the structural evaluation metrics:

```bash
npx tsx scripts/calculate-ground-truth-metrics.ts
```

Use audit mode to check whether the cases and labels are sufficiently resolved:

```bash
npx tsx scripts/calculate-ground-truth-metrics.ts --audit
```

The scripts should be executed in accordance with their current implementation and the experimental protocol. If a command fails, inspect the script and `package.json` for its required arguments and dependencies.

### Step 8: Update the pilot results

Run the pilot-results reporting script:

```bash
npx tsx scripts/pilot-results-reporter.ts
```

Review the updated results and generated artifacts. Confirm that the reported values correspond to the latest browser-test results, functional evidence, predictions, and reviewed ground truth.

## Experiment Pipeline

The intended workflow is:

1. Define the pilot tasks and expected behavior.
2. Implement the frontend cases using IBM Carbon React components.
3. Evaluate implementations against the structural design-system rules.
4. Execute browser tests to collect functional evidence.
5. Review structural findings and functional-equivalence evidence.
6. Generate predictions for the structural-only and functional-aware approaches.
7. Compare predictions against independently reviewed ground truth.
8. Calculate and report evaluation metrics.

The structural-only baseline and functional-aware approach should be evaluated against the same reviewed ground truth to support a meaningful comparison.

## Evaluation Metrics

The experiment uses four principal metrics:

| Metric | Definition |
|---|---|
| Precision | TP / (TP + FP) |
| Recall | TP / (TP + FN) |
| False-positive rate (FPR) | FP / (FP + TN) |
| False-negative rate (FNR) | FN / (FN + TP) |

Where:

- **TP (True Positive):** A genuine violation correctly predicted as a violation.
- **FP (False Positive):** A compliant case incorrectly predicted as a violation.
- **TN (True Negative):** A compliant case correctly predicted as compliant.
- **FN (False Negative):** A genuine violation incorrectly predicted as compliant.

If a metric's denominator is zero, the result should be reported as undefined rather than automatically assigned a value of zero.

The primary research objective is to investigate whether the functional-aware approach reduces false-positive detections while maintaining an acceptable level of violation detection.

## Project Structure

Important experiment files include:

```text
src/
  docs/
    experimental-protocol.md
    pilot/
      pilot-task-catalog.md
      ground-truth-examples.md
      browser-test-protocol.md
      pilot-results.md
      generated/
        pilot-test-spec.json
        structural-metrics.json
        p01-context.md

scripts/
  generate-pilot-spec.ts
  generate-playwright-tests.ts
  generate-functional-evidence.ts
  generate-functional-aware-predictions.ts
  calculate-ground-truth-metrics.ts
  pilot-results-reporter.ts

tests/
  pilot/
  generated/
```

This is an overview of the key experiment artifacts. Refer to the repository for the complete and current directory structure.

## Research Status and Limitations

The current prototype contains an initial nine-case pilot experiment covering Button, TextInput, and Checkbox.

The pilot is intended to validate the experimental workflow, investigate potential false-positive detections, and identify methodological issues before conducting a larger evaluation.

The results are preliminary and should not be generalized beyond the evaluated cases. Reliable conclusions require independently reviewed ground truth, consistent evaluation rules, reproducible test execution, and further experiments with a larger and more diverse set of implementations.

## Reproducibility

For reproducible results:

- Use the dependency versions recorded in the lockfile.
- Record the Node.js version and relevant environment details.
- Execute the browser tests using the documented Playwright configuration.
- Review ground-truth labels independently before calculating metrics.
- Regenerate functional evidence, predictions, and metrics after changing the test cases or evaluation rules.
- Retain generated artifacts and test reports to support verification of the reported results.

