# AI-Generated Frontend Compliance Evaluation

A research prototype for evaluating design-system compliance in AI-generated frontend code using **React, TypeScript, Vite, IBM Carbon React, and Playwright**.

The project investigates whether incorporating functional-equivalence evidence into structural compliance evaluation can reduce false-positive design-system violation detections.

## Research Objective

The prototype compares two approaches:

1. **Structural-only baseline:** Evaluates frontend implementations against predefined design-system rules.
2. **Functional-aware approach:** Combines structural findings with functional-equivalence evidence to distinguish genuine design-system violations from structurally different implementations that preserve the required behavior.

The initial pilot experiment focuses on three IBM Carbon React components:

- Button
- TextInput
- Checkbox

## Technology Stack

- React
- TypeScript
- Vite
- IBM Carbon React (`@carbon/react`)
- Playwright for browser-based functional tests
- Node.js and TypeScript scripts for experiment automation

## Getting Started

### Prerequisites

Install a compatible version of Node.js and npm.

### 1. Clone the repository

```bash
git clone https://github.com/JavascriptFreak/ai-generated-frontend-compliance.git
cd ai-generated-frontend-compliance
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal, typically `http://localhost:5173`.

## Running the Pilot Experiment

### Run browser tests

```bash
npx playwright test
```

To run the pilot tests with detailed test output:

```bash
npx playwright test --reporter=list
```

To run a specific test file:

```bash
npx playwright test tests/pilot/p01.spec.ts
```

Check the repository's `playwright.config.ts` and test directories for the current test configuration.

### View the HTML test report

```bash
npx playwright show-report
```

### Run experiment scripts

The repository includes scripts for generating pilot specifications, functional evidence, predictions, and evaluation metrics. Run the scripts using the commands defined in `package.json` or the repository's experiment documentation.

For example, if the corresponding npm scripts are configured:

```bash
npm run
```

This lists the available npm scripts. Alternatively, inspect `package.json` to identify the exact commands for the experiment pipeline.

## Evaluation Metrics

The pilot evaluation uses the following metrics:

- **Precision:** Proportion of predicted violations that are genuine violations.
- **Recall:** Proportion of genuine violations correctly detected.
- **False-positive rate (FPR):** Proportion of compliant cases incorrectly classified as violations.
- **False-negative rate (FNR):** Proportion of genuine violations incorrectly classified as compliant.

The metrics are calculated from true positives (TP), false positives (FP), true negatives (TN), and false negatives (FN).

Browser-test results provide functional evidence; they do not independently establish design-system compliance or ground truth. Ground-truth labels must be established and reviewed separately.

## Project Documentation

The experiment documentation is maintained in `src/docs/` and includes the experimental protocol, pilot task catalog, ground-truth examples, browser-test protocol, pilot results, and generated evaluation artifacts.

Refer to the repository's current directory structure and scripts for the exact file locations and execution commands.

## Research Status

This repository contains an initial nine-case pilot experiment. The results are intended to validate the experimental workflow and identify methodological issues before conducting a larger evaluation.

Pilot findings should be interpreted as preliminary and should not be generalized beyond the evaluated cases without further testing.
