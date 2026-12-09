# Browser Test Protocol for the Pilot Experiment

## 1. Purpose

This protocol defines a reproducible procedure for testing the browser behaviour of the nine pilot cases (P01–P09) in the thesis experiment, *Automated Evaluation and Correction of Design-System Compliance in AI-Generated Frontend Code*.

The experiment uses IBM Carbon React components: Button, TextInput, and Checkbox.

The browser tests establish whether each implementation satisfies its specified behavioural requirements. Browser-test results are recorded independently from structural design-system compliance and functional-equivalence classifications.

A failed test must not automatically be classified as a design-system violation. The failure must first be investigated to determine whether it originates from the implementation, the test itself, or the execution environment.

## 2. Scope and prerequisites

### 2.1 Component scope

The initial pilot covers the following components:

| Component | Behaviour under test |
|---|---|
| Button | Visibility, enabled/disabled state, click response, and required action |
| TextInput | Initial value, text entry, value updates, and disabled or read-only behaviour where specified |
| Checkbox | Initial checked state, toggling, checked-state persistence during interaction, and disabled behaviour where specified |

Only properties and behaviours required by the corresponding pilot task are tested. Unsupported properties or behaviours must not be added as requirements retrospectively.

### 2.2 Prerequisites

Before running the tests, verify that:

- Node.js and the project's required dependencies are installed.
- The IBM Carbon React dependency and version are documented.
- The application starts successfully using the configured development command.
- Playwright is installed as a development dependency.
- The Playwright configuration points to the correct test directory and application URL.
- All nine pilot cases have an implementation or are explicitly marked as not implemented.
- The initial state, user action, expected outcome, and reference label for each case are documented in `pilot-task-catalog.md` and `ground-truth-examples.md`.

The pilot uses `@playwright/test`. The existing project version is 1.65.1; record any version change in the experiment log.

## 3. Mapping pilot cases to browser tests

Every included pilot case must have a corresponding browser test or a documented reason why automated testing is not yet possible.

Use the following table to link each case to its requirements. Populate the component and action columns from the approved task catalog rather than inferring them from evaluator predictions.

| Pilot case | Task reference | Component | Required action and assertion | Test status |
|---|---|---|---|---|
| P01 | T01 or confirmed mapping | From catalog | From task specification | Pending |
| P02 | T02 or confirmed mapping | From catalog | From task specification | Pending |
| P03 | T03 or confirmed mapping | From catalog | From task specification | Pending |
| P04 | T04 or confirmed mapping | From catalog | From task specification | Pending |
| P05 | T05 or confirmed mapping | From catalog | From task specification | Pending |
| P06 | T06 or confirmed mapping | From catalog | From task specification | Pending |
| P07 | T07 or confirmed mapping | From catalog | From task specification | Pending |
| P08 | T08 or confirmed mapping | From catalog | From task specification | Pending |
| P09 | T09 or confirmed mapping | From catalog | From task specification | Pending |

**Important:** These task references are provisional until checked against the actual task catalog. If the task catalog uses a different mapping, update this table to match it. Do not invent missing task details.

The excluded task, if any, must not be counted among the nine pilot cases.

## 4. General browser-testing procedure

Apply the following procedure to every included case.

1. **Identify the case.** Record the pilot ID, task ID, implementation path, and required initial state.
2. **Start the application.** Use the project's configured development command.
3. **Open the target page.** Navigate to the documented local application URL.
4. **Verify the initial state.** Check that the expected component and relevant controls are visible and in the required initial state.
5. **Perform the specified action.** Use a real browser interaction, such as clicking a button, entering text, or toggling a checkbox.
6. **Assert the expected outcome.** Verify the observable result specified by the task, including updated values, state changes, or the expected response.
7. **Record the result.** Save the test outcome, assertion details, and relevant evidence.
8. **Investigate failures.** Determine whether the failure is behavioural, test-related, environmental, or inconclusive before drawing conclusions.
9. **Repeat when required.** After correcting a test or environment problem, rerun the same case under the same documented conditions.

Each test must begin from a known initial state. If a previous interaction changes the page, reload the page or recreate the initial state before running the next independent test.

## 5. Component-specific test procedures

### 5.1 Button

**Procedure**

1. Navigate to the pilot page containing the target button.
2. Locate the button using an accessible role and its accessible name.
3. Assert that the button is visible.
4. Check whether it is enabled or disabled, as required by the task.
5. If the task specifies an enabled button, click it.
6. Assert the required observable result, such as a changed message, updated UI state, or triggered action.
7. If the task specifies a disabled button, assert that it is disabled and verify that the prohibited action does not occur.
8. Record all assertions and any failures.

**Example Playwright assertions**

```typescript
const button = page.getByRole('button', {
  name: 'Submit',
});

await expect(button).toBeVisible();
await expect(button).toBeEnabled();

await button.click();

await expect(
  page.getByRole('status')
).toHaveText('Submitted');
```

This example assumes the task defines a button named `Submit` and a status message reading `Submitted`. Replace these values with the actual requirements of the relevant pilot case.

A click test is not sufficient by itself if the task requires a particular result. Assert the actual expected outcome.

### 5.2 TextInput

**Procedure**

1. Navigate to the relevant pilot page.
2. Locate the input using its accessible label.
3. Assert that the input is visible.
4. Verify the initial value if the task specifies one.
5. If text entry is required, fill the input with the predefined test value.
6. Assert that the input contains the expected value.
7. If the task requires a downstream response, verify that response separately.
8. If the input is disabled or read-only, assert the corresponding state and verify that the prohibited interaction does not change its value.
9. Record the outcome and evidence.

**Example Playwright assertions**

```typescript
const input = page.getByRole('textbox', {
  name: 'Full name',
});

await expect(input).toBeVisible();
await expect(input).toHaveValue('');

await input.fill('Test User');

await expect(input).toHaveValue('Test User');
```

The example assumes the initial value is empty and the input label is `Full name`. Adapt it to the actual pilot task.

For a read-only input, check `toHaveAttribute('readonly', '')` or the appropriate DOM state. For a disabled input, use `toBeDisabled()`.

### 5.3 Checkbox

**Procedure**

1. Navigate to the relevant pilot page.
2. Locate the checkbox using its accessible label.
3. Assert that it is visible.
4. Verify whether its initial state is checked or unchecked.
5. If the task requires a toggle, click the checkbox or use its accessible interaction.
6. Assert the new checked state.
7. If the task requires toggling back, perform a second interaction and assert the restored state.
8. If the checkbox is disabled, verify that it cannot be changed through normal user interaction.
9. Record the outcome and evidence.

**Example Playwright assertions**

```typescript
const checkbox = page.getByRole('checkbox', {
  name: 'Accept terms',
});

await expect(checkbox).toBeVisible();
await expect(checkbox).not.toBeChecked();

await checkbox.check();

await expect(checkbox).toBeChecked();

await checkbox.uncheck();

await expect(checkbox).not.toBeChecked();
```

This example assumes the checkbox starts unchecked and supports both checked and unchecked states. Use the actual initial state and required interactions from the pilot task.

For a disabled checkbox, use `toBeDisabled()` and assert that its state remains unchanged.

## 6. Reproducible test configuration

Use a single documented Playwright configuration for the initial Chromium-based pilot. The following settings provide a baseline for deterministic execution and evidence collection.

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,
  retries: 0,
  workers: 1,

  reporter: [
    ['list'],
    ['html', {
      outputFolder: 'playwright-report',
      open: 'never',
    }],
    ['json', {
      outputFile: 'test-results/results.json',
    }],
  ],

  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:5173',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },

  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
```

**Configuration notes**

- Confirm that port `5173` matches the project's actual development server.
- Keep the existing working server command if the project uses a different framework or port.
- The `CI` setting requires the Node.js environment type definitions or an equivalent project configuration.
- The JSON and HTML reports provide machine-readable results and a human-readable report.
- Screenshots, traces, and videos are supporting evidence; they do not replace assertions or manual investigation.
- If the configuration or test setup changes, record the change before comparing results across runs.

## 7. Running the tests

From the repository root, execute:

```bash
npm ls @playwright/test
npx playwright --version
npx playwright test
```

To run a particular test file:

```bash
npx playwright test tests/pilot.spec.ts
```

To open the HTML report after a completed run:

```bash
npx playwright show-report playwright-report
```

Use the actual test file path if the project has a different name.

Record the command, date and time, environment, commit or source revision, and overall result for every experimental run. Do not change the test requirements merely to make a failing test pass.

## 8. Failure, timeout, and inconclusive-test handling

A failed browser test is an observation requiring investigation, not an automatic design-system classification.

| Outcome | Meaning | Required action |
|---|---|---|
| Passed | All required assertions succeeded | Save the result and supporting evidence |
| Failed — behavioural defect | The implementation did not satisfy a verified requirement | Record the failed assertion and investigate the implementation |
| Failed — test defect | The test used an incorrect selector, assumption, setup, or assertion | Correct the test, document the change, and rerun |
| Failed — environment defect | The application, browser, server, dependency, or environment prevented valid execution | Resolve the environment problem and rerun |
| Timed out | An operation or assertion exceeded its configured timeout | Inspect traces, logs, loading behaviour, and environment before assigning a cause |
| Inconclusive | Evidence is insufficient to determine whether the required behaviour is satisfied | Record the missing evidence and reason; do not force a pass or fail label |
| Not run | The case could not be executed or has not yet been attempted | Record the reason and leave the outcome pending |

### 8.1 Investigation procedure

For every failed or timed-out test:

1. Identify the first failing assertion or operation.
2. Inspect the error message, browser console, and relevant network or application logs.
3. Inspect the screenshot and trace, if available.
4. Confirm that the expected initial state and selector are correct.
5. Check whether the application started successfully and whether the correct page was loaded.
6. Determine whether the failure is reproducible.
7. Assign a provisional failure cause and document the evidence.
8. Rerun after correcting a confirmed test or environment problem.

If the cause remains unclear, keep the test outcome inconclusive. Do not classify an implementation as behaviourally incorrect solely because a test timed out.

Retries are disabled in the initial configuration to make the first failure visible. If reruns are performed for diagnosis, record each attempt separately. Do not silently replace the original result with a later successful result.

## 9. Evidence collection and storage

Store pilot evidence in a consistent directory structure:

```text
evidence/
└── pilot/
    ├── browser-tests/
    │   ├── results.json
    │   ├── verification-log.md
    │   └── runs/
    │       └── <run-id>/
    │           ├── environment.md
    │           ├── errors/
    │           ├── screenshots/
    │           ├── traces/
    │           └── videos/
    └── design-system-evaluation/
        └── classifications.csv
```

Playwright may initially save reports and attachments under its configured output directories. Copy or reference them in the evidence structure after each run, preserving the original files and their association with the run ID.

For each run, retain the following where applicable:

- **Test output:** terminal output, JSON report, and HTML report.
- **Error details:** failed assertion, stack trace, browser console errors, and relevant application logs.
- **Screenshots:** the browser state at failure, where available.
- **Traces:** Playwright trace files for inspecting actions, snapshots, and timing.
- **Videos:** recordings where enabled and available.
- **Environment information:** operating system, Node.js version, Playwright version, browser version, application revision, and execution date.
- **Manual investigation:** explanation of the failure cause, supporting evidence, and any corrective action.

Do not fabricate evidence for tests that have not run. If a trace, screenshot, or video was not produced, record it as unavailable and explain why when relevant.

## 10. Browser-test verification log

Maintain one row per pilot case and test attempt.

| Field | Description |
|---|---|
| Run ID | Unique identifier for the execution |
| Pilot ID | P01–P09 |
| Task ID | Corresponding task from the approved catalog |
| Implementation | File or implementation identifier |
| Initial state verified | Yes, no, or unknown |
| Action performed | Exact user interaction |
| Expected result | Requirement defined before execution |
| Actual result | Observed browser behaviour |
| Browser-test outcome | Passed, failed, timed out, inconclusive, or not run |
| Failure cause | Behavioural, test, environment, or unresolved |
| Evidence | Paths to reports, errors, screenshots, traces, or videos |
| Investigation | Explanation of the outcome |
| Rerun reference | Related diagnostic or subsequent run, if applicable |

The verification log records what happened during browser execution. It does not determine the final structural compliance or functional-equivalence labels.

## 11. Separation of browser testing and design-system evaluation

The experiment must maintain three distinct records.

**Record A — Browser-test outcome**

Indicates whether the required behaviour was successfully verified through browser execution.

**Record B — Manual ground truth**

Contains the independently established structural compliance label and functional-equivalence label for each pilot case. These labels must be established from the task specification, approved Carbon rulebook, and documented evidence, not from the automated evaluator's predictions.

**Record C — Automated evaluation**

Contains the classifications produced by the conventional structural evaluator and the functional-equivalence-aware approach.

A browser test can fail while structural compliance remains undetermined. Similarly, a test may pass even when the implementation uses a prohibited structure. Behavioural correctness and structural compliance are different properties.

Only compare automated classifications against the appropriate manual ground-truth labels after the relevant evidence has been reviewed.

## 12. Completion criteria

The browser-testing phase is complete when:

- All nine included pilot cases have a documented mapping to their tasks.
- Every implemented case has an explicit initial state, action, and expected assertion.
- Button, TextInput, and Checkbox behaviours are tested according to their respective requirements.
- The Playwright configuration and environment are documented.
- Test execution results are saved in a machine-readable report.
- Failures and timeouts are investigated or explicitly marked unresolved.
- Screenshots, traces, and error details are retained when available.
- Browser-test outcomes remain separate from design-system and functional-equivalence labels.
- Any unimplemented or untested cases are explicitly reported rather than counted as successful.

## 13. Limitations

This protocol defines the browser-testing procedure; it does not claim that all nine cases have been implemented or that the tests currently pass.

The final reliability of the experiment depends on the accuracy of the task specifications, the independence of the manual ground truth, the reproducibility of the execution environment, and the correctness of the test assertions.

The pilot results should be interpreted as preliminary evidence. Conclusions about false-positive reduction must be based on the comparison between independently established ground truth and the predictions of both evaluation approaches, not on browser-test pass rates alone.
