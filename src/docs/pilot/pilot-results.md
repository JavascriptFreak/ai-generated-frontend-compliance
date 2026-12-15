# Pilot Experiment Results

## 1. Purpose

This document records the results of the initial pilot experiment for evaluating design-system compliance in AI-generated frontend code using IBM Carbon React components.

The pilot compares:

1. **Structural-only baseline:** classifies implementations using predefined structural design-system rules.
2. **Functional-aware approach:** uses structural findings and functional-equivalence evidence to distinguish genuine design-system violations from structurally different implementations that preserve the required behaviour.

The pilot includes nine cases, P01–P09. Results must be based on independently established manual ground truth, actual evaluator outputs, and recorded browser-test evidence.

## 2. Experiment Status

The status below is refreshed from the current results table, generated evaluator predictions, and Playwright report. Ground-truth labels are read from the document and are not changed by this script.

| Item | Status |
|---|---|
| Initial pilot scope | 9 cases (P01–P09) |
| Manual ground-truth structural labels | Complete (9/9 cases) |
| Manual ground-truth functional-equivalence labels | Complete (9/9 cases) |
| Structural-only predictions | Complete (9/9 cases) |
| Functional-aware predictions | In progress (6/9 cases have predictions) |
| Playwright browser tests | Recorded for all 9 cases |
| Evidence collection | Recorded for all 9 executed cases |
| Confusion matrices and metrics | Recalculate with the dedicated metrics script after predictions or ground-truth labels change |

Browser-test outcomes are recorded separately from design-system compliance classifications. A passing browser test does not establish structural compliance, and a failed or inconclusive test does not automatically establish a design-system violation.

## 3. Results Table

Use the following labels consistently:

- **Ground-truth structural label:** `Compliant`, `Violation`, or `Pending`.
- **Ground-truth functional-equivalence label:** `Equivalent`, `Not equivalent`, or `Pending`.
- **Structural-only prediction:** `Compliant`, `Violation`, `Uncertain`, or `Pending`.
- **Functional-aware prediction:** `Compliant`, `Violation`, `Equivalent alternative`, `Uncertain`, or `Pending`.
- **Browser-test outcome:** `PASS`, `FAIL`, `INCONCLUSIVE`, `NOT RUN`, or `PENDING`.

The ground-truth labels must be established independently of both evaluators.

| Case | Ground-truth structural label | Ground-truth functional equivalence | Structural-only prediction | Functional-aware prediction | Browser-test outcome | Evidence path | Error or uncertainty reason |
|---|---|---|---|---|---|---|---|
| P01 | Compliant | Equivalent | Compliant | Structurally compliant, behavior preserved | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P02 | Violation | Equivalent | Violation | Structural violation, behavior equivalent | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P03 | non_compliant | not_equivalent | Violation | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P04 | Compliant | Equivalent | Compliant | Structurally compliant, behavior preserved | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P05 | Non-compliant | Equivalent | Violation | Structural violation, behavior equivalent | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P06 | Compliant | Not equivalent | Violation | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P07 | Compliant | Equivalent | Compliant | Structurally compliant, behavior preserved | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P08 | Non-compliant | Equivalent | Violation | Structural violation, behavior equivalent | PASS | test-results/results.json | All recorded Playwright assertions passed. |
| P09 | Compliant | Not equivalent | Violation | Pending | PASS | test-results/results.json | All recorded Playwright assertions passed. |

## 4. Browser-Test Evidence

For each case, record the browser-test outcome independently of the evaluator predictions.

Evidence should include, where available:

- Playwright test output and execution status.
- The specific assertion that passed or failed.
- Error messages and stack traces.
- Screenshots showing the relevant UI state.
- Playwright traces, where available.
- The test file and case identifier.
- Any timeout, environment failure, or unresolved ambiguity.

A browser test is `PASS` only when all required assertions for that case pass. A test is `FAIL` when an assertion fails under a valid test execution. Use `INCONCLUSIVE` when the test cannot establish the expected behaviour because of an unresolved environment issue, timeout, or insufficient evidence.

Do not treat an unexecuted test as a failure.

## 5. Classification and Metric Definitions

Calculate the metrics separately for the structural-only baseline and the functional-aware approach, using the same eligible cases and independently established ground truth.

For the primary comparison, define the positive class as **a genuine structural design-system violation**.

| Classification | Meaning |
|---|---|
| TP (true positive) | Ground truth identifies a violation, and the evaluator predicts a violation. |
| FP (false positive) | Ground truth identifies compliance, but the evaluator predicts a violation. |
| TN (true negative) | Ground truth identifies compliance, and the evaluator predicts compliance. |
| FN (false negative) | Ground truth identifies a violation, but the evaluator predicts compliance. |

Only cases with established ground truth and usable evaluator predictions should contribute to the confusion matrix. Exclude unresolved or uncertain cases from the binary calculation and report the exclusion count.

### Metric formulas

**Precision**

\[
\mathrm{Precision}=\frac{TP}{TP+FP}
\]

The proportion of predicted violations that are genuine violations.

**Recall**

\[
\mathrm{Recall}=\frac{TP}{TP+FN}
\]

The proportion of genuine violations detected.

**False-positive rate (FPR)**

\[
\mathrm{FPR}=\frac{FP}{FP+TN}
\]

The proportion of compliant cases incorrectly classified as violations.

**False-negative rate (FNR)**

\[
\mathrm{FNR}=\frac{FN}{FN+TP}
\]

The proportion of genuine violations incorrectly classified as compliant.

If a denominator is zero, report the corresponding metric as `N/A`; do not substitute zero.

## 6. Metric Results

Metrics are calculated from resolved ground-truth labels and usable predictions.

### Structural-only baseline

- Eligible cases: 9
- Excluded or uncertain cases: 0

| Metric | Result |
|---|---:|
| TP | 4 |
| FP | 2 |
| TN | 3 |
| FN | 0 |
| Precision | 66.67% |
| Recall | 100.00% |
| FPR | 40.00% |
| FNR | 0.00% |

### Functional-aware approach

- Eligible cases: 6
- Excluded or uncertain cases: 3

| Metric | Result |
|---|---:|
| TP | 3 |
| FP | 0 |
| TN | 3 |
| FN | 0 |
| Precision | 100.00% |
| Recall | 100.00% |
| FPR | 0.00% |
| FNR | 0.00% |

The functional-aware binary calculation uses the structural ground-truth target. Equivalent alternatives are mapped to Compliant according to the declared evaluator rules.
## 7. Comparison and Interpretation

- Structural-only false positives: 2
- Functional-aware false positives: 0
- Absolute FPR difference (baseline − functional-aware): 40.00%
- Structural-only recall: 100.00%
- Functional-aware recall: 100.00%

The functional-aware approach has a lower observed FPR on its eligible cases.

Check that both evaluators use comparable eligible cases before interpreting differences.

Interpret these results as preliminary because the pilot contains only nine cases.
## 8. Completion Criteria

The results document is ready for analysis when:

- [ ] All nine cases have explicit task mappings.
- [ ] Manual structural-compliance labels are established independently.
- [ ] Functional-equivalence labels and supporting evidence are recorded.
- [ ] Both evaluators have produced recorded predictions.
- [ ] Browser-test outcomes are recorded separately.
- [ ] Evidence paths are verified.
- [ ] Errors and uncertain cases are documented.
- [ ] TP, FP, TN, and FN are calculated for each approach.
- [ ] Precision, recall, FPR, and FNR are calculated using eligible cases.
- [ ] The comparison is interpreted against the research question.

**Current conclusion:** No empirical conclusion can yet be drawn about whether functional-aware evaluation reduces false-positive detections. The results remain pending until the required labels, predictions, and test evidence have been established.


