## 1. Purpose and Objective

The document specifies the initial controlled scope of IBM Carbon React components used in the thesis prototype in order to evaluate compliance and equivalence of the design system in the AI-generated frontend code.

The purpose of the scope is to ensure reproducibility of the evaluation. It is important to specify which components are included in the scope, which properties and behaviours of the public API are supported, which kind of deviations from the design system will be considered as well as what requirements are excluded from the initial experiment.

The initial scope is intentionally narrow and includes only three common components of form interface:

- Button
- TextInput
- Checkbox

It is supposed that the scope allows for small-scale experimental tasks. Generated implementations can be evaluated against the specified specification, verified whether all selected elements along with their properties are included and whether there is any structure deviation affecting UI behavior.

## 2. Environment and Carbon Version
| Attribute | Description |
|---|---|
| Design System | IBM Carbon Design System |
| Component Library | `@carbon/react` |
| Package Version | 1.119.0 |
| Framework | React |
| Language | TypeScript / TSX |
| Evaluating | AI-generated frontend implementations |
| Components | Button, TextInput, Checkbox |

The design system in the project is IBM Carbon Design System implemented by the `@carbon/react` package, which version is 1.119.0. The version of the package was found in the local project environment through the package manager.

Before beginning the process of preparing the benchmark, the API of the selected components will be checked against the TypeScript declarations available with the current version of the package. This way it is ensured that the component configuration used in the evaluation is consistent with the library version.

If the version of the package will be changed during the project development process, the component API as well as the definition of the component scope will be rechecked and updated if necessary.

The experimental project will include a lock file to provide reproducibility of the dependency versions. The environment documentation of the experiment will include the versions of Node.js, the package manager, React, test runner and the browser or runtime used for testing.
## 3. Selected Components
### 3.1 Button

**Purpose:** Shows that the user performs some action, such as form submission, saving data, and moving forward to the next stage.

Why included:
There are apparent variants and sizes of buttons and actions can be easily verified. There is a chance to distinguish between the implementation which differs structurally and that one which provides required interaction.

scope:
- Variants provided through the Carbon type property.
- Size provided through the Carbon size property.
- States enabled and disabled.
- Interaction of the user and the required action callback.
- Label and role of the button in the task description.

The types of values that were initially taken into account are primary, secondary, danger, ghost, danger-primary, danger-ghost, and danger-tertiary based on the confirmation from the specific declaration file which will be used in the project. The sizes of primary buttons which have been tested are xs, sm, md, lg, xl, and 2xl.

Only values documented in the installed version and selected for the experimental task should be regarded as supported. The task description should provide the required variant and size in case these properties are appropriate.

### 3.2 TextInput
**Purpose:** Gets a line of text that a user types in.

Why included:
 Text inputs can be effective in verifying whether the new implementation is functional, especially in terms of taking user inputs, validation, and states change.

scope:
- A stable `id` and label `text`.
- A value or a default value set by using `value` or `defaultValue` depending on the task.
- text that shows in the input before the user types anything.
- `Input type` if the task needs it.
- States: enabled, disabled, read-only.
- States: invalid and `invalidText`.
- States: warning and `warnText` if the task says to include it.
- Helper text.
- Possible values for `size`.
- Change event and what happens when the value changes.

The size configuration values supported by the file of the installed component are listed as xs, sm, md, and lg. There are other properties supported by the component API, including id, labelText, value, defaultValue, placeholder, type, disabled, readOnly, invalid, invalidText, warn, warnText, helperText, and size.

All the property combinations listed in the task must be possible in the Carbon version. For controlled inputs the implementation must change the given value when the user types something. For inputs the starting value and what happens after the user interacts with it must be clear, in the task.

### 3.3 Checkbox

**Purpose:** The checkbox component allows to either check or uncheck a particular option, like enabling a feature or accepting terms and conditions.

**Why included:**

The checkboxes could be used for this research since their checked or unchecked states are easily identifiable and testable. Furthermore, it would help check whether an implementation differing from the original in its structure operates correctly in response to the user's interaction with it.

**Initial scope:**

- Stable `id` and `labelText`.
- Either default `checked` state using `defaultChecked` or controlled `checked` state as required by the task.
- Enabled and disabled states.
- Invalid and warning states if necessary according to the task.
- Indeterminate state if explicitly defined.
- Change handling and checking the new checked state after the change occurred.

In the installed version of the Carbon library (`@carbon/react` 1.119.0), there are available properties like `id`, `labelText`, `decorator`, `defaultChecked`, `disabled`, `indeterminate`, `invalid`, `warn`, and `onChange`. The implementation and testing will follow the callback signature provided by the installed package that includes the event and the object with `checked` state and `id`.

For the sake of the initial benchmarking, only those properties will be involved that are required by the experimental tasks.

## 4. Verified Component APIs
This section outlines the Carbon component properties used in the experiment. It covers only the parts of the Carbon API needed for the evaluation.

### 4.1 Button
### Button API and Evaluation Scope
| API item | Verified initial scope | Evaluation relevance |
| --- | --- | --- |
| `kind` | `primary`, `secondary`, `danger`, `ghost`, `danger--primary`, `danger--ghost`, `danger--tertiary` | Ensures the button uses the variant requested in the task. |
| `size` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl` | Ensures the button has the requested size. |
| `disabled` | Supported | Ensures the button is unactivable if disabled. |
| `onClick` | Supported by the Carbon Button API | Ensures the button action occurs on click. |
| Button label | Visible text provided by the task | Ensures the button displays the correct text and action label. |

The installed declarations of the Carbon package serve as the main documentation of properties, their types, default values and possible values. Even though the Button component can have more properties, they are out of the initial experimental scope unless mentioned in the task.

**Behavioral checks**

The evaluation will check whether:

1. The button contains the label requested in the task.
2. The requested `kind` and `size` are used when needed.
3. The click of an enabled button triggers the required action.
4. The click of a disabled button doesn't activate the action.
5. The action is done, not replaced with another action.

### 4.2 TextInput
The below table describes the properties of TextInput which were considered during the first experiment. The most important thing here is the list of properties which help determine whether the AI-generated code satisfies the design system and works in the expected way.
| API item | Verified initial scope | Evaluation relevance |
|---|---|---|
| `id` | Supported | Defines the input itself and associates it with its label. |
| `labelText` | Supported | Determines whether there is the proper label for the input. |
| `value` / `defaultValue` | Supported | Determines whether the input value/initial value is correct. |
| `placeholder` | Supported | Determines whether the input shows the appropriate placeholder text. |
| `type` | Supported | Determines whether the input has the required type. |
| `disabled` | Supported | Determines whether the user cannot change the value of the disabled input. |
| `readOnly` | Supported | Determines whether the input is read-only. |
| `invalid` / `invalidText` | Supported | Determines the validation status of the input and error text in case of invalid input. |
| `warn` / `warnText` | Supported | Indicates that the required warning condition is triggered and the correct warning message is displayed. |
| `helperText` | Supported | Indicates that the input element contains the expected helper text. |
| `size` | `xs`, `sm`, `md`, `lg` | Indicates that the input element has the expected size. |
| `onChange` | Supported | Indicates that the input event handling is correct. |

**Behavioral checks**

The following cases will be tested in the experiment to make sure that the TextInput works as expected:

1. The input shows the necessary label and this label is properly tied to the input field for screen readers.
2. The input shows the initial value according to the task requirements.
3. When the user enters text into the input, the input changes according to the chosen controlled/uncontrolled implementation.
4. The disabled and readonly modes work as expected.
5. The validation message, warning, helper text, and placeholder text show up only when they are set in the task.
6. The input has the requested size where size is a task requirement.

These checks will be used to see if the implementation which has a different structure from the Carbon TextInput component provides the needed behaviour.
### 4.3 Checkbox

#### Properties of the API used in the evaluation

| API item | Initial scope verification | Evaluation relevancy |
| --- | --- | --- |
| `id` | Supported | Helps to identify the checkbox. |
| `labelText` | Supported | Tests the presence of the required label. |
| `defaultChecked` | Supported | Checks the checked property of an uncontrolled checkbox. |
| `disabled` | Supported | Tests that the checkbox cannot be toggled using standard interactions. |
| `indeterminate` | Supported | Tests the indeterminate state if it is set. |
| `invalid` | Supported | Tests the invalid state if it is set. |
| `warn` | Supported | Tests the warn state if it is set. |
| `onChange` | Supported; the event handler gets `checked` and `id` through its data parameter. | Tests if the state changes are handled following the event handler signature of the installed Carbon version. |

#### Behavioral tests

The following test cases will be run in the experiment to ensure that the Checkbox component behaves properly:

1. The checkbox has the correct label.
2. It starts off in the expected state.
3. Choosing/deselecting the checkbox results in the correct state transition.
4. A disabled checkbox cannot be modified by the user.
5. When an indeterminate, invalid or warning state is specified in the task, then the resulting state is as specified.
6. The change handler adheres to the callback signature of the installed Carbon version.
## 5. Behavioural Requirements
The benchmark must outline how each task is supposed to behave without any reference to how the implementation of the AI-generated code looks like. Each task should provide brief details about how the UI should look, its initial state, actions that the user is supposed to take, and what should be accomplished.

The following requirements are applicable to all the appropriate tasks:

1. **Visible behaviour:** The interaction must be testable by taking some action from the user and observing the outcome.
2. **Correct state:** Initial states and any post-user manipulation states need to be correct in respect of task requirements.
3. **Disabled state:** Disabled elements must prevent the user from performing prohibited actions and changing their state.
4. **Correct labeling:** Every control needs to have the required label; where necessary, this label should be correctly linked to the control as well.
5. **Validations and warning signs:** If there is a necessity for validation messages and warning signs, they should occur; otherwise, these shouldn’t occur.
6. **No side effects:** The repair process needs to affect only the violation without influencing other controls, labels, actions, etc.
7. **Repeatable results:** Execution of the same task with the same test environment and procedures should result in the same evaluation results.

### Principle of Functional Equivalence

Two implementations can be regarded as functionally equivalent in a given task if they meet the same explicitly specified behavioral criteria, despite different DOM and implementation specifics.

The criterion of functional equivalence does not imply design-system compliance. Thus, a standard HTML button that performs the same action as a Carbon Button does not meet a task rule that explicitly calls for the Carbon component. Therefore, the evaluation should differentiate between the two aspects of conformance.

In case a behavioral test cannot provide a reliable assessment of whether a criterion is fulfilled or not, the evaluation result must be reported as inconclusive.
## 6. Design-System Compliance Boundaries
The first experiment differentiates compliance on a component level from correct behavior.

### 6.1 Scope of compliance tests

The assessment will be performed for compliance tests which can be evaluated using the task specification and the API of the chosen Carbon component. This includes:

- The component usage test – verifying that the implementation uses the required Carbon component.
- Properties test – checking whether all required properties are used and values correspond to the installed version of Carbon.
- Labeling and initial state verification – verifying that the component has the correct label/text and initial state according to the task.
- Visual variants and sizes test – verifying whether the required visual variants and size of the component are used.
- States test – checking whether the components are disabled, read-only, validate, warn or have selected state as needed by the task.
- Behavior and interaction tests – verifying whether the component does the required action and changes the state properly during the user interaction.
- API compatibility test – verifying that the implementation uses proper properties of Carbon API installed.

These tests comprise the scope of the evaluation which can be used to find out whether the generated implementation complies with the design system requirements and behavior.

### 6.2 Structural deviations

A structural deviation arises when the generated implementation is not compliant with the rules of the Carbon design system. These include:

- Using a standard HTML element or any other component to replace a Carbon component that is required.
- Using property name or values that are not supported by the current version of Carbon.
- Not providing a mandatory property, including `kind`, `size` or the stated state.
- Generating a custom control rather than the Carbon component that is mandatory.

However, a structural deviation does not automatically imply that there is something wrong with the behavior of the generated implementation. It is possible that a native HTML button will execute the mandatory action even though the task explicitly asks for a Carbon Button. Behavioral tests are therefore used to verify if the generated implementation is still meeting the requirements of the task.

It is necessary to distinguish between structural compliance and functional behavior in order to detect false positive violation reports.

### 6.2 Structural violations

Structural violations take place when the implementation generated is not compliant with the rules provided by the Carbon design system. Some examples include:

- Using a different Carbon component instead of a required one, or even using a common HTML element.
- Using a non-existent property name or its value for the installed Carbon library version.
- Omitting a required property, such as a specific `kind`, `size` or state.
- Implementing a custom control instead of using a required Carbon component.

A structural violation does not imply that the implementation is behaving incorrectly. A standard HTML button may do what is required, while the task itself clearly indicates that a Carbon Button should be used. Behavioral tests are employed in order to verify if the implementation fulfills the behavioral task requirements.

Separating structural compliance from functional behavior is crucial in order to detect false-positive violation detections, where an implementation is marked as incorrect although it still performs the required behavior.

### 6.3 Out-of-scope compliance checks

At first, the experiment will check the adherence to a narrow range of design system compliance rules and functional requirements. The aim of the experiment is not to verify all aspects of the frontend. The following verification procedures are out of the scope of this experiment unless they are explicitly specified in a future revision:

- Pixel-perfect matching of the visuals in different browsers, devices, and resolutions.
- All Carbon components, design tokens, themes, and design principles except those specified in the current scope.
- Full automated accessibility audit.
- More complex interactions than those specified in the task requirements.
- Responsiveness and rendering incompatibilities between browsers.
- Performance, security, and production readiness of the application.
- Each property or their combinations for the three specified Carbon components.
- Subjective visual preferences which cannot be expressed as clearly as testable requirements.

Accessibility is important in the experiment but is out of its core scope. If needed, tasks will require at least some minimum requirements regarding labels and user interactions with the components. Passing these checks means meeting the specified requirements but not compliance with the Web Content Accessibility Guidelines (WCAG).

### 6.4 Evaluation outcome categories

Outcome categories will be established for each implementation according to the findings from design-system compliance checks and behavioral tests as follows:

- **Compliant:** The implementation complies with the design-system rules.
- **Confirmed violation:** The implementation violates one or several design-system rules.
- **Behaviorally equivalent despite structural difference:** The implementation does not comply with the required structure, but passes all the specified behavioral tests.
- **Functionally incorrect:** The implementation fails at least one behavioral test.
- **Uncertain / un-evaluable:** There is no sufficient data or test coverage to give a reliable classification.

Evaluation rules will be clear to allow for consistent classification of the outcomes. Design-system compliance and functional correctness will be considered independently since an implementation may fail the design-system rules and still be behaviorally correct. Both results will be classified separately to avoid misclassification of the latter as a functional failure.
## 7. Verification Evidence
### Evidence for Verification and Reproducibility

Any statements concerning the Carbon component APIs should be backed up with evidence from the particular version of the dependency that was used during the experiment. At the first stage of the research project set-up, the package version and the APIs of the chosen components were checked. The evidence mentioned above should be stored in the thesis repository in order to verify and reproduce the findings in the future.

The following table provides an overview of the evidence which should be stored.

| Evidence Item | Verification Method | Evidence to Be Stored |
|---|---|---|
| Carbon package version | Execution of `npm ls @carbon/react` command | Terminal output and corresponding lockfile line |
| Button API | Examination of Button TypeScript declaration | Declaration excerpt or the related terminal output |
| TextInput API | Examination of TextInput TypeScript declaration | Declaration excerpt or the related terminal output |
| Checkbox API | Examination of Checkbox TypeScript declaration | Declaration excerpt or the related terminal output |
| Components' behaviour | Execution of automated tests for the prototype | Test files and their execution results |
| Task reproducibility | Execution of the same tasks in the recorded environment | Environment information and experiment results |

The one for the original scope is @carbon/react 1.119.0. To verify this, you can use:

npm ls @carbon/react

The declaration files from the installed package may be used to confirm the available properties and event handlers for every particular component. The commands given below demonstrate how the declarations may be found.

```bash
grep -n -E "kind\\??:|size\\??:|disabled\\??:|onClick\\??:" \
  node_modules/@carbon/react/lib/components/Button/Button.d.ts

grep -n -E "labelText|value\\??:|defaultValue|placeholder|readOnly|invalid|invalidText|warnText|helperText|size\\??:|onChange" \
  node_modules/@carbon/react/lib/components/TextInput/TextInput.d.ts

grep -n -E "labelText|defaultChecked|disabled|indeterminate|invalid|warn|onChange" \
  node_modules/@carbon/react/lib/components/Checkbox/Checkbox.d.ts
```

These paths are the examples of the expected locations of the packages. Before the execution of the given commands, it is required to check the installed package and confirm that the declaration files may be found there.

The output of the given commands should be saved in the repository or noted in the experiment notes. The exact paths of the declaration files and version of the package used for the API verification should be specified. When the dependency version changes, the API checks should be updated.

**Status of existing evidence**

The package version and API documentation presented in this scope have been reviewed at the beginning of the project. Nevertheless, the relevant declarations and automated tests' results should be provided to this paper as supplementary material in order for it to become a full-fledged research artefact.

This paper outlines verification requirements and describes checks done during the setup process. It does not constitute evidence itself to prove the claim about the API and the component behaviour.
## 8. Scope Exclusions and Limitations

The scope of the initial component has a few limitations, which need to be taken into account when analyzing the obtained results.

1. **Limited component set:** The analysis takes into account only the Button, TextInput, and Checkbox components. Other Carbon components have not been analyzed, therefore the results cannot be extrapolated onto other Carbon components.

2. **APIs dependent on the version:** The evaluation was conducted for the installed version of Carbon. Different versions can have different property names, data types, default values, etc.

3. **Task-dependent equivalence:** The criterion of functional equivalence is measured against the required behavior of each task. Implementation is said to be equivalent if it satisfies the required behavior.

4. **Incomplete behavioral testing:** Testing all cases guarantees only that the implementation satisfies the requirements covered by tests, but not necessarily all interactions.

5. **Visual limitations:** The test covers the specified component versions and sizes but does not seek visual equivalence down to the pixel level.

6. **Accessibility limitations:** Simple labels and interactions might be tested, but an exhaustive accessibility test is not within the scope of this initial evaluation.

7. **Automated repair:** Scope definition does not determine if automated repair works. Any automatically fixed implementation should be tested separately for its ability to satisfy the design-system rules and preserve proper behavior.

8. **Ground truth:** Expected compliance and behavior outputs need to be defined for generated code evaluation. Those are supposed to be based on task descriptions, Carbon API validation, and pre-defined tests. In cases when ground truth is not clear, the corresponding item should be marked as uncertain instead of being classified as something unsupported.

9. **Implementation differences:** The same behavior can be achieved in various ways. Thus, implementation differences in DOM structure only can’t be considered to prove functional correctness or incorrectness of particular implementations.

The scope can be extended in subsequent versions to cover other Carbon components, properties of API, accessibility requirements, visual criteria, and more complicated interactions.
## 9.  References
1. IBM Carbon Design System, **React Components**. https://carbondesignsystem.com/components/overview/

2. IBM Carbon Design System, **Button Component**. https://carbondesignsystem.com/components/button/usage/

3. IBM Carbon Design System, **Text Input Component**. https://carbondesignsystem.com/components/text-input/usage/

4. IBM Carbon Design System, **Checkbox Component**. https://carbondesignsystem.com/components/checkbox/usage/

5. The `@carbon/react` package, version `1.119.0`, is installed in the thesis project. The TypeScript declaration files from this installed version serve as the reference for verifying the component APIs used in this document.
