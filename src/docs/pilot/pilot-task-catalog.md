# Pilot Task Catalog

## 1. Purpose and Scope

This catalog defines the nine tasks included in the initial pilot experiment for evaluating design-system compliance and functional equivalence in AI-generated frontend code.

The pilot uses IBM Carbon React components:

- Button
- TextInput
- Checkbox

The nine included cases comprise three scenarios per component:

1. Required Carbon component implementation.
2. Alternative native HTML implementation with equivalent expected behaviour.
3. Implementation with an intentionally incorrect or missing behaviour.

The catalog specifies the expected behaviour and structural requirements independently of the automated evaluators. Actual implementation files and final ground-truth labels must be verified separately.

## 2. Task-to-Case Mapping

| Task ID | Pilot case | Component | Scenario | Pilot status |
|---|---|---|---|---|
| T01 | P01 | Button | Required Carbon Button | Included |
| T02 | P02 | Button | Alternative HTML button | Included |
| T03 | P03 | Button | Incorrect interaction | Included |
| T04 | P04 | TextInput | Required Carbon TextInput | Included |
| T05 | P05 | TextInput | Alternative HTML input | Included |
| T06 | P06 | TextInput | Incorrect input behaviour | Included |
| T07 | P07 | Checkbox | Required Carbon Checkbox | Included |
| T08 | P08 | Checkbox | Alternative HTML checkbox | Included |
| T09 | P09 | Checkbox | Incorrect state behaviour | Included |
| T10 | — | Verify against existing task | Outside the initial pilot | Excluded |

**T10 exclusion reason:** The initial pilot is limited to nine cases to maintain a balanced design of three components and three scenario types per component. T10 is excluded from the initial evaluation to preserve this scope. Record its actual scenario and the reason it is deferred before finalising this catalog.

The mapping above must be checked against the existing task descriptions before being treated as final.

## 3. Task Specifications

### T01 — P01: Button — Required Carbon Button

- **Initial UI state:** A Carbon Button is visible with the required label and enabled state.
- **User action:** Activate the button.
- **Expected result:** The specified action occurs, and the expected observable result is produced.
- **Structural requirement:** Use the required IBM Carbon `Button` component and a supported API, variant and size as specified by the task.
- **Required behavioural checks:**
  - The required label is visible.
  - The button is enabled when required.
  - Pointer activation triggers the expected action.
  - Keyboard activation works where applicable.
  - The expected observable result occurs.
- **Implementation evidence:** Record the source file and browser-test results.

### T02 — P02: Button — Alternative HTML Button

- **Initial UI state:** A native HTML button displays the same required label and initial state as T01.
- **User action:** Activate the button.
- **Expected result:** The same specified action and observable result as T01 occur.
- **Structural requirement:** The task requires Carbon `Button`; a native HTML button does not satisfy this explicit component requirement.
- **Required behavioural checks:**
  - The required label is visible.
  - Pointer activation triggers the expected action.
  - Keyboard activation works where applicable.
  - The same observable result as T01 occurs.
- **Implementation evidence:** Record the source file and compare the observable behaviour with T01.

### T03 — P03: Button — Incorrect Interaction

- **Initial UI state:** The button displays the required label and appears enabled.
- **User action:** Activate the button.
- **Expected result:** The required action must occur.
- **Structural requirement:** Assess the implementation independently against the Carbon Button rules; do not assume that a behavioural failure establishes a structural violation.
- **Required behavioural checks:**
  - The label is visible.
  - The control can be activated when enabled.
  - The required action actually occurs.
  - The expected result is observable.
- **Implementation evidence:** Record the failing assertion, reproduction steps and observed result.

### T04 — P04: TextInput — Required Carbon TextInput

- **Initial UI state:** A Carbon TextInput displays the required label, placeholder and initial value specified by the task.
- **User action:** Enter the required test value.
- **Expected result:** The field accepts the input and reflects the expected value. Any specified validation behaviour occurs.
- **Structural requirement:** Use Carbon `TextInput` with supported properties, including the required `id`, `labelText`, input type and applicable state properties.
- **Required behavioural checks:**
  - The label is visible and appropriately associated with the input.
  - The initial value and placeholder match the specification.
  - The field accepts the required input.
  - The resulting value is correct.
  - Required validation feedback appears when applicable.
- **Implementation evidence:** Record the source file and input and validation test results.

### T05 — P05: TextInput — Alternative HTML Input

- **Initial UI state:** A native HTML input presents the same required label, initial value and placeholder as T04.
- **User action:** Enter the same test value used for T04.
- **Expected result:** The input accepts the value and produces the same required observable behaviour as T04.
- **Structural requirement:** The task requires Carbon `TextInput`; a native HTML input does not satisfy that explicit component requirement.
- **Required behavioural checks:**
  - The required label is visible and appropriately associated with the field.
  - Input changes produce the expected value.
  - Required validation behaviour matches the specification.
  - Disabled or read-only restrictions work if specified.
- **Implementation evidence:** Record the source file and compare the observable behaviour with T04.

### T06 — P06: TextInput — Incorrect Input Behaviour

- **Initial UI state:** A TextInput is visible with the specified label and initial state.
- **User action:** Enter a test value or perform the input action defined by the task.
- **Expected result:** The field must update its value and satisfy the specified validation and state requirements.
- **Structural requirement:** Assess the component and properties independently against the Carbon TextInput rules.
- **Required behavioural checks:**
  - The field displays the required label.
  - Input is accepted when permitted.
  - The displayed or stored value updates correctly.
  - Required validation feedback appears.
  - Specified disabled or read-only restrictions are respected.
- **Implementation evidence:** Identify the exact failed requirement and retain the corresponding test output.

### T07 — P07: Checkbox — Required Carbon Checkbox

- **Initial UI state:** A Carbon Checkbox displays the required label and specified initial checked state.
- **User action:** Toggle the checkbox.
- **Expected result:** The checkbox changes to the opposite state, and any specified dependent result occurs.
- **Structural requirement:** Use Carbon `Checkbox` with supported properties, including `id`, `labelText`, and applicable state properties.
- **Required behavioural checks:**
  - The label is visible and appropriately associated with the control.
  - The initial checked state is correct.
  - Selecting the checkbox produces the expected state.
  - Deselecting it restores the expected state.
  - A disabled checkbox cannot be changed through normal user interaction when specified.
- **Implementation evidence:** Record the source file and observed state transitions.

### T08 — P08: Checkbox — Alternative HTML Checkbox

- **Initial UI state:** A native HTML checkbox displays the same required label and initial checked state as T07.
- **User action:** Toggle the checkbox.
- **Expected result:** The checkbox exhibits the same required state transitions and dependent behaviour as T07.
- **Structural requirement:** The task requires Carbon `Checkbox`; a native HTML checkbox does not satisfy that explicit component requirement.
- **Required behavioural checks:**
  - The required label is visible and associated with the control.
  - The initial checked state is correct.
  - Selecting and deselecting produces the expected transitions.
  - Specified disabled-state restrictions work.
  - Required dependent behaviour is preserved.
- **Implementation evidence:** Record the source file and compare the observable behaviour with T07.

### T09 — P09: Checkbox — Incorrect State Behaviour

- **Initial UI state:** A checkbox is visible with the specified label and initial checked state.
- **User action:** Select or deselect the checkbox.
- **Expected result:** The state must transition correctly and any specified dependent behaviour must occur.
- **Structural requirement:** Assess the implementation independently against the Carbon Checkbox rules.
- **Required behavioural checks:**
  - The label and initial state are correct.
  - The required state transition occurs.
  - The resulting checked state is correct.
  - Specified disabled, indeterminate or validation states behave as required.
  - Any required dependent behaviour occurs.
- **Implementation evidence:** Record the exact failed state transition, reproduction steps and browser-test output.

## 4. Excluded Task

### T10 — Excluded from the Initial Pilot

- **Pilot case mapping:** None.
- **Status:** Excluded from the initial nine-case experiment.
- **Reason:** The initial pilot is restricted to three components and three scenario types per component.
- **Required documentation:** Preserve the original T10 title and specification, document why it is deferred, and confirm that it is not included in the P01–P09 evaluation dataset.
- **Future use:** T10 may be considered for a later extension, but it must not be added to the initial results without formally revising the experimental scope.

## 5. Ground-Truth and Evidence Rules

1. Establish expected behaviour and structural requirements before reviewing evaluator predictions.
2. Record structural compliance and functional equivalence as separate outcomes.
3. A native HTML alternative may be functionally equivalent while violating an explicit Carbon component requirement.
4. A structurally compliant implementation may still fail a behavioural requirement.
5. Use source inspection, the applicable rulebook requirement and browser-test evidence to support manual decisions.
6. Mark results as pending or unverified when evidence is insufficient.
7. Do not treat an expected scenario as a confirmed implementation result until the implementation has been inspected and tested.

## 6. Completion Checklist

- [ ] Verify the actual T01–T10 task descriptions.
- [ ] Confirm the mapping between T01–T09 and P01–P09.
- [ ] Document T10's actual title and exclusion rationale.
- [ ] Confirm the initial UI state for every included task.
- [ ] Specify the user action and expected observable result for every task.
- [ ] Link each structural requirement to the Carbon rulebook.
- [ ] Define the required behavioural checks.
- [ ] Record implementation file paths and test evidence.
- [ ] Reconcile the catalog with `ground-truth-examples.md`.
- [ ] Keep all final ground-truth decisions pending until independently verified.
