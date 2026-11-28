# Structural Compliance Check Rules

## 1\. Objective

This is the document describing the set of rules used to verify compliance of the AI-generated React code with the chosen IBM Carbon Design System components and APIs.

In the first release of the thesis prototype, the following components will be evaluated:

-   `Button`

-   `TextInput`

-   `Checkbox`

The objective of this approach is to determine the structural differences between the generated code and the requirements specified for each particular task. However, this does not mean that the implementation is erroneous because its functionality should also be verified.

## 2\. Scope and assumptions

The rules specified in this file are applied on the installed `@carbon/react` version `1.119.0`.

These are the assumptions made:

-   The task description specifies which components, properties, labels and behaviors need to be supported.

-   A rule is checked only if it is related to the current task.

-   A property is considered to be missing only if the task or an applicable rule require it.

-   Different ways of implementing the same functionality shouldn't be considered as violations if they fulfill the requirements and have the same behavior.

-   These rules constitute the first version of the thesis rulebook and could be revised after applying them to the selected benchmark tasks.

The goal is to ensure that the evaluation is consistent while minimizing false positives on the implementations fulfilling the specified requirements.

## 3\. Rules for structural compliance

Unique ID of each rule will be used to record the result of test in order to compare it with the results of other tasks.

| Rule ID | Component | Rule | Checking method |
| --- | --- | --- | --- |
| BTN-01 | Button | Use Carbon `Button` component when task requires this component. | Check whether the JSX is converted to `Button` component, which was imported from `@carbon/react`. |
| BTN-02 | Button | If the task gives a button kind, then use one of the supported `kind` properties. | Check whether the set value is one of the supported `kind` properties. |
| BTN-03 | Button | If the task gives a button size, then use one of the supported `size` properties. | Check whether the set value is one of the supported `size` properties. |
| BTN-04 | Button | Specify the required text for button or its accessible name. | Check whether the required text or accessible name is provided. |
| BTN-05 | Button | Specify the required `disabled` state for button. | Check whether the button has the required `disabled` property set. |
| TI-01 | TextInput | When the task requires, use Carbon
| TI-02 | TextInput | Labelled input must have label. | `labelText` must be provided according to the task requirement. |
| TI-03 | TextInput | TextInput component must have required size. | The value must match one of the following values: `xs`, `sm`, `md` or `lg`. |
| TI-04 | TextInput | TextInput component must have the required type. | Check `type` property according to the task requirement. |
| TI-05 | TextInput | TextInput component must have the required value, placeholder or initial value. | Check `value`, `defaultValue` or `placeholder` property accordingly to the task. |
| TI-06 | TextInput | TextInput component must have required disabled or readonly state. | `disabled` and `readOnly` properties must be checked if necessary. |
| TI-07 | TextInput | Required validation or warning feedback must be provided. | Check `invalid`, `invalidText`, `warn` or `warnText` properties accordingly. |
| CB-01 | Checkbox | Required Checkbox component should use Carbon `Checkbox` component. | It must resolve to the `Checkbox` imported from `@carbon/react`. |
| CB-02 | Checkbox | Required label must be provided for the checkbox. | `labelText` must match the task requirement. |
| CB-03 | Checkbox | Required default checked state must be provided. | Check `defaultChecked` or its controlled state implementation.
| CB-04 | Checkbox | Implement the required disabled state. | Inspect the `disabled` property if the task indicates that it is required. |
| CB-05 | Checkbox | Maintain the required indeterminate state. | Inspect the `indeterminate` property if the task requires this state. |
| CB-06 | Checkbox | Implement the required invalid/warning state. | Inspect the `invalid` or `warn` property if it is required by the task. |
| GEN-01 | All | Utilize properties and acceptable values. | Verify that the component configuration matches the approved Carbon API documentation. |
| GEN-02 | All | Maintain the required labels and accessible names. | Inspect if the appropriate labeling requirements are met. |
| GEN-03 | All | Implement the required Carbon component and not another component. | Inspect the component type if the task explicitly requires the use of the Carbon component. |

These rules need to be applied based on the requirements of the respective task. For example, if no specific button size is specified in the task, then lack of `size` property cannot automatically be considered a violation.

## 4\. Rules for specific components

### 4.1 Button

The installed Carbon version allows the following kinds of `Button`:

-   `primary`

-   `secondary`

-   `danger`

-   `ghost`

-   `danger--primary`

-   `danger--ghost`

-   `danger--tertiary`

-   `tertiary`

The available sizes of buttons are:

-   `xs`

-   `sm`

-   `md`

-   `lg`

-   `xl`

-   `2xl`

For each task, during evaluation, the evaluator should check that the specified by the task kind and size are in the above list.

It is important to note that if the task doesn't specify a certain kind or size, it is wrong to report a violation just because this property was not specified in the component.

### 4.2 TextInput

The supported sizes of `TextInput` are `xs`, `sm`, `md`, and `lg`.

The properties for the first evaluation are as follows: `id`, `labelText`, `value`, `defaultValue`, `placeholder`, `type`, `disabled`, `readOnly`, `invalid`, `invalidText`, `warn`, `warnText`, `helperText`, `size`, and `onChange`.
Nevertheless, testing the code will not suffice to ensure that the input works properly, because a component may have `onChange` handler but may not update the state as expected. This should be tested via a behavioral test.

### 4.3 Checkbox

The parameters which play role in the initial assessment of the checkbox include:

`id`, `labelText`, `decorator`, `defaultChecked`, `disabled`, `indeterminate`, `invalid`, `warn`, and `onChange`.

If there is a requirement for a specific initial checked status, the evaluator should see whether this is achieved via `defaultChecked` or by the proper implementation of controlled state.

The described change handler gets two arguments, namely the event and an object with the new value of `checked` state as well as `id` of the checkbox.

There is a structural test that can verify whether there is a handler where it is necessary. It does not guarantee that the callback does what it supposed to do or that it returns expected results.
### 5. Structural checks and behavioural checks

Since structural evaluation and behavioural evaluation have different goals, they need to be done separately.

| Aspect | Structural check | Behavioural check |
|---|---|---|
| Component identity | Determines whether the needed Carbon component is used. | Determines whether the rendered component has the needed interaction. |
| Properties values | Determines whether the needed properties and supported values are provided. | Determines whether the properties produce the expected effect. |
| Labels | Determines whether the needed label or accessible name configuration is provided. | Determines whether the control is properly labelled and accessible in the rendered interface. |
| Disabled state of the button | Determines the configured `disabled` property value. | Interacts with the control to make sure that the disabled button cannot be enabled. |
| Changes of the text input | Determines the needed value or callback configuration. | Types some text and determines the resulting value and the application state. |
| State of the checkbox | Determines the needed state and relevant callback configuration. | Switches the checkbox and determines the resulting checked state and callback behaviour. |

In particular, this is essential for the thesis.

Even an AI-generated implementation could be different from the expected one structurally but provide the required functionality.

Rather than this, the assessment process should make use of behavioural information to see if the implementation constitutes an actual violation, a functionally equivalent substitute, or one that cannot be accurately classified at the moment.

This technique will help achieve the key goal of minimizing false violations.
## 6. Reporting evaluation outcomes

Each rule should be reported with the outcome recorded in a common way.

The following data must be recorded:

- **Rule ID:** Identifier of the evaluated rule.
- **Outcome:** The result of the evaluation (`pass`, `violation`, `not applicable`, `uncertain`).
- **Evidence:** The code location or test result that confirms the outcome.
- **Rationale:** A brief rationale for assigning the particular outcome.
- **Behavioral test ID:** Relevant test ID (if there is any applicable behavioral test).

The `uncertain` outcome is used if the information available is not enough to come up with a reliable outcome. For instance, a property assigned via a spread object or dynamically determined one may not be easily evaluated by means of static analysis.

Such cases should not be treated as violation automatically. Keeping those separate will help analyze the limitations of the evaluation technique.

7\. Limitations
---------------

This set of rules represents the first attempt at designing checks for the three selected Carbon components. It does not claim to address all potential requirements of the Carbon Design System.

There are certain patterns of coding that can make structural analysis more complicated. They include imported aliases, wrapper components, spread attributes, conditional rendering, and dynamic property assignment. Evaluator should process these patterns as much as possible and indicate its uncertainty if there is not enough information to make a judgment.

Moreover, rules do not fully analyze visual look and interface accessibility or correctness of user interaction. This has to be done through different techniques.

Thus, passing of all structural checks cannot be considered a guarantee of full conformance of the generated implementation to the design system.

The rulebook will be the base for the implementation of the prototype for the thesis. It will be adjusted during the course of benchmark tasks, evaluation and experiments development.

8\. Related documents
---------------------

The following documents give more information that is necessary for using the above rules:

-   `component-scope.md` specifies the chosen components and scope of the first assessment.

-   `carbon-api-reference.md` contains a list of Carbon API properties, valid values and callbacks.

-   Behavioral tests specify the expected interface states and behavior for every benchmark task.

All these documents allow one to assess the structural compliance and determine whether the detected differences affect the required behavior.