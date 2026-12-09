# Ground Truth Examples for the Pilot Experiment

## 1. Purpose

This document defines the manually established ground truth for the nine pilot cases used to evaluate design-system compliance in AI-generated frontend code.

The pilot focuses on three IBM Carbon React components:

- Button
- TextInput
- Checkbox

The objective is to distinguish genuine design-system violations from alternative implementations that preserve the required UI behaviour.

Ground-truth labels must be established independently of the outputs produced by either the conventional structural evaluator or the proposed functional-equivalence-aware evaluator.

## 2. Labelling Principles

Each pilot case is assessed along two independent dimensions.

**Structural compliance**

- **Compliant:** Uses the required IBM Carbon component and satisfies the applicable structural rules.
- **Non-compliant:** Violates an explicitly defined structural requirement.
- **Pending:** The implementation or required evidence has not yet been reviewed.

**Functional equivalence**

- **Equivalent:** The implementation satisfies all specified behavioural requirements.
- **Not equivalent:** At least one required behaviour is missing or incorrect.
- **Unverified:** Available evidence is insufficient to establish equivalence.

A structurally non-compliant implementation may still be functionally equivalent. This distinction is essential to identifying potential false-positive violation detections.

## 3. Ground-Truth Table

The following nine cases form the initial labelling register. The case descriptions are proposed test categories and must be reconciled with the actual implementations in the pilot task catalog.

| Case | Component and test scenario | Expected UI behaviour | Structural compliance | Functional equivalence | Manual reference label |
|---|---|---|---|---|---|
| P01 | Button — required Carbon Button | Displays the required label; responds to activation as specified. | Compliant if the required Carbon Button API and structural rules are satisfied. | Equivalent if the required activation behaviour passes testing. | Pending manual verification |
| P02 | Button — alternative HTML button | Displays the same label and performs the required action without using the mandated Carbon Button component. | Non-compliant if Carbon Button usage is explicitly mandatory. | Equivalent if all required interaction and state checks pass. | Pending manual verification |
| P03 | Button — incorrect interaction | Displays the expected label but fails a required action or interaction state. | Assess independently against the structural rules. | Not equivalent if the behavioural failure is confirmed. | Pending manual verification |
| P04 | TextInput — required Carbon TextInput | Displays the required label and accepts the specified input. | Compliant if the required Carbon TextInput API and structural rules are satisfied. | Equivalent if input, value updates and required validation behaviour pass. | Pending manual verification |
| P05 | TextInput — alternative HTML input | Accepts the same input and supports the required behaviour without using the mandated Carbon TextInput component. | Non-compliant if Carbon TextInput usage is explicitly mandatory. | Equivalent if all specified input and validation behaviours pass. | Pending manual verification |
| P06 | TextInput — incorrect input behaviour | Displays an input field but fails a required value update, validation or other specified behaviour. | Assess independently against the structural rules. | Not equivalent if the behavioural failure is confirmed. | Pending manual verification |
| P07 | Checkbox — required Carbon Checkbox | Displays the required label and supports the specified checked and unchecked states. | Compliant if the required Carbon Checkbox API and structural rules are satisfied. | Equivalent if the required state transitions and related behaviour pass. | Pending manual verification |
| P08 | Checkbox — alternative HTML checkbox | Supports the same required checkbox behaviour without using the mandated Carbon Checkbox component. | Non-compliant if Carbon Checkbox usage is explicitly mandatory. | Equivalent if all specified state and interaction checks pass. | Pending manual verification |
| P09 | Checkbox — incorrect state behaviour | Displays a checkbox but fails a required state transition or related interaction. | Assess independently against the structural rules. | Not equivalent if the behavioural failure is confirmed. | Pending manual verification |

**Important:** These are proposed scenarios, not claims that the current implementations have already passed or failed. Confirm the actual source code, task specifications and test evidence before assigning final labels.

## 4. Detailed Ground-Truth Record

Complete one record for each pilot case.

### P01 — Button: Required Carbon Component

- **Task specification:** Record the original task requirement.
- **Implementation file:** Record the actual file path.
- **Expected UI behaviour:** Record the required label, activation result, enabled or disabled states, and any other specified behaviour.
- **Expected structural compliance:** Compliant only if the implementation satisfies the documented Carbon Button requirements.
- **Alternative implementation:** Record whether a structurally different implementation exists.
- **Functional equivalence:** Equivalent only if the implementation satisfies every required behavioural condition.
- **Manual evidence:** Record the source-code inspection and relevant browser-test results.
- **Reason for label:** Explain which explicit requirements were satisfied or violated.
- **Reviewer decision:** Pending.

### P02 — Button: Alternative HTML Implementation

- **Task specification:** Record the original task requirement.
- **Implementation file:** Record the actual file path.
- **Expected UI behaviour:** Identify the required action and observable result.
- **Expected structural compliance:** Non-compliant only when the rulebook explicitly requires the Carbon Button component and the implementation violates that requirement.
- **Alternative implementation:** Describe the HTML element or alternative component used.
- **Functional equivalence:** Equivalent if all required behaviours match the specification.
- **Manual evidence:** Record the source inspection and browser-test results.
- **Reason for label:** Explain why the implementation is structurally different and whether that difference affects behaviour.
- **Reviewer decision:** Pending.

### P03 — Button: Incorrect Interaction

- **Task specification:** Record the original task requirement.
- **Implementation file:** Record the actual file path.
- **Expected UI behaviour:** Specify the action and expected observable result.
- **Expected structural compliance:** Assess independently using the rulebook.
- **Alternative implementation:** Record whether an alternative structure is present.
- **Functional equivalence:** Not equivalent if a required interaction demonstrably fails.
- **Manual evidence:** Record the failing assertion, reproduction steps and observed result.
- **Reason for label:** Identify the exact behavioural requirement that was not satisfied.
- **Reviewer decision:** Pending.

### P04–P06 — TextInput Cases

For each TextInput case, document the required label, input type, value handling, disabled or read-only states, and validation behaviour where applicable.

Inspect the implementation against the verified Carbon TextInput API and the relevant structural rules. Use browser tests to establish whether input changes, validation feedback and required states behave as specified.

For alternative HTML inputs, determine structural compliance separately from functional equivalence. For incorrect-interaction cases, identify the specific failed requirement rather than assuming that a visual difference constitutes a functional failure.

Record the source files, test evidence, rationale and reviewer decision separately for P04, P05 and P06.

### P07–P09 — Checkbox Cases

For each Checkbox case, document the required label, initial checked state, state transitions, disabled state and any specified indeterminate or validation behaviour.

Inspect the implementation against the verified Carbon Checkbox API and the applicable structural rules. Use browser tests to establish whether the observed state and interaction behaviour matches the task specification.

For alternative HTML checkboxes, determine whether the structure violates an explicit Carbon requirement while preserving the required behaviour. For incorrect-interaction cases, record the exact failed state transition or behavioural requirement.

Record the source files, test evidence, rationale and reviewer decision separately for P07, P08 and P09.

## 5. Evidence Requirements

Every final ground-truth decision must be supported by evidence independent of the evaluators being compared.

Acceptable evidence includes:

1. The original pilot task specification.
2. Source-code inspection of the implementation.
3. The applicable structural rule from the Carbon rulebook.
4. Browser-test results demonstrating the expected behaviour.
5. Reproduction steps and observed outcomes for failures.
6. Screenshots or other relevant evidence, where useful.

A passing Playwright test does not, by itself, prove structural compliance. Likewise, a structural violation does not, by itself, prove functional failure.

If the implementation has not been tested or the evidence is inconclusive, retain the status **Pending** or **Unverified** rather than guessing.

## 6. Final Label Schema

Use separate fields in the ground-truth data:

| Field | Allowed values |
|---|---|
| `structural_compliance` | `compliant`, `non_compliant`, `pending` |
| `functional_equivalence` | `equivalent`, `not_equivalent`, `unverified` |
| `manual_reference_label` | `confirmed_compliant`, `confirmed_violation`, `equivalent_alternative`, `functional_failure`, `unresolved` |

Apply the following interpretation:

- `confirmed_compliant`: Structurally compliant and functionally equivalent.
- `confirmed_violation`: A structural violation is confirmed, and functional equivalence has been ruled out.
- `equivalent_alternative`: A structural violation is confirmed, but the implementation preserves all required behaviour.
- `functional_failure`: A required behaviour fails, regardless of whether a separate structural violation is present.
- `unresolved`: Evidence is insufficient to make a reliable final determination.

Because structural and functional properties are independent, retain both dimension-specific labels even when assigning a combined reference label. If a case has both a structural violation and a functional failure, record both facts and resolve the combined label according to a documented rule rather than silently discarding either finding.

## 7. Ground-Truth Completion Checklist

- [ ] Verify that P01–P09 match the actual task catalog.
- [ ] Inspect each implementation and record its file path.
- [ ] Record the required behaviour for each task.
- [ ] Apply the documented Carbon structural rules independently.
- [ ] Run the relevant browser tests and record the evidence.
- [ ] Assign separate structural-compliance and functional-equivalence labels.
- [ ] Record the rationale for every final manual decision.
- [ ] Mark unsupported conclusions as pending or unverified.
- [ ] Freeze the ground-truth labels before comparing evaluator predictions.

## 8. Role in the Evaluation

Once the nine cases have verified ground-truth labels, use the same reference labels to evaluate both approaches:

1. Conventional structural compliance evaluation.
2. Functional-equivalence-aware evaluation.

Compare their predictions with the independently established ground truth to calculate true positives, false positives, true negatives and false negatives. Calculate precision, recall and false-positive rate only after defining the positive class consistently for both approaches.

The principal research objective is to determine whether functional-equivalence checks reduce false-positive structural-violation detections without concealing genuine design-system violations or accepting behaviourally incorrect implementations.
