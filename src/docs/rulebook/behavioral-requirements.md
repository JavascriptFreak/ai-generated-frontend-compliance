# Purpose

This paper outlines how the three chosen **IBM** Carbon React components are expected to work in this project: Button, TextInput, and Checkbox.

The idea here is to verify if the generated frontend code can support interactions and UI states needed in a certain test case. Correctness of component implementation is an important factor, but not the only one – implementation should act correctly when being interacted with by a user.

This criteria will be used in the rulebook for assessing design system compatibility in AI-generated frontend code.

## 2. Scope

The scope of the first behavioral assessment includes:

- Button
- TextInput
- Checkbox

The assessment of the components will be done on the basis of their interactions, states, visual effects, and accessibility considerations. The structural and visual requirements have been defined in structural-rules.md.

## 3. General Requirements

The checks that are applicable to the chosen components are as follows:

1. Every interaction from the user should lead to the result that is stated in the test case.
2. The disabled component cannot react to user interactions the same way as the enabled one does.
3. States should be set up and changed correctly.
4. The input value should be processed based on the settings of the component.
5. There should be accessible labels to understand the purpose of a component.
6. The behavior of the component should be changed when the property of the component is changed.
7. A new implementation structure does not equal behavioral failure if the required behavior is preserved.

Behavior should be evaluated based on test conditions and expected results. It is not sufficient to evaluate the behavior only based on the appearance.

## 4. Button Behavior Requirements

### 4.1 Behavior required

If the Button is active, then the Button should enable the user to activate its action. The following tests outline what behavior needs to be checked.

| ID | Requirement | Expected result |
|---|---|---|
| BTN-B01 | Click an active Button | The associated action is activated. |
| BTN-B02 | Click an inactive Button | The default behavior for Button is not activated. |
| BTN-B03 | Activate the Button with the keyboard | Activates the Button through the use of the keyboard. |
| BTN-B04 | Inspect the Button label | The Button has a proper name describing its function. |
| BTN-B05 | Toggle the disabled property | Behavior of the Button is as per the value of the disabled property. |
| BTN-B06 | Activate the Button once | Activation occurs without running the same action twice. |

### 4.2 States to take into account

According to the test case, the button might be clicked in the following states:

- Enabled;
- Disabled;
- Focused;
- Hovered;
- Pressed / active.

The loading and anti-repeating features should be taken into account only when specified in the relevant test case.

### 4.3 How to validate the behavior

Checking button behavior involves the following steps:

- Clicking the button and making sure the appropriate action takes place.
- Attempting to activate the button in the disabled state.
- Testing the button activation with the keyboard.
- Making sure the button is provided with an accessible name.
- Changing the state of the button and making sure the interaction changes.

## 5. TextInput Behavioral Requirements

### 5.1 Expected behavior

A TextInput component must allow users to input and modify text and to see the current value based on the properties of the component. The following tests represent the expected behavior.

| ID | Requirement | Expected outcome |
|---|---|---|
| TXT-B01 | Enter text into an enabled input | The input accepts the entered text. |
| TXT-B02 | Modify an existing value | The value shown is modified according to user action. |
| TXT-B03 | Perform an action on a disabled input | The input does not accept any user interaction. |
| TXT-B04 | Perform an action on a read-only input | The input accepts viewing but does not accept editing. |
| TXT-B05 | Set a placeholder | The placeholder is shown when appropriate, e.g. when the input is empty. |
| TXT-B06 | Update a controlled input | The shown value is the same as the value provided by the controlling application. |
| TXT-B07 | Call the change callback | An appropriate event and value information is passed to the handler configured for this purpose. |
| TXT-B08 | Set an invalid state | An appropriate invalid state and error information is conveyed. |
| TXT-B09 | Set a warning state | An appropriate warning state and warning information is conveyed. |
| TXT-B10 | Link an input with a label | The input has an appropriate accessible name. |

## 6.2 States to test

The behavior could be evaluated for the following states of the checkbox:

- Checked
- Unchecked
- Disabled
- Focused
- Indeterminate
- Invalid
- Warning

Testing the behavior of the indeterminate state shall be conducted separately from the tests for the checked and unchecked states.

## 6.3 How to verify the behavior

Checkbox behavior could be verified through:

- Selecting and unselecting the checkbox.
- Ensuring that the checked state changes as expected.
- Changing the state when the checkbox is disabled.
- Verifying the initial state when a default value is set.
- Ensuring that the callback function gets the proper event and checked-state information.
- Interaction through keyboard.
- Ensuring the correct accessible name.

## 7. Behavioral Equivalence

Two implementations for the given test case are considered to be behaviorally equivalent if they fulfill the required specification criteria that are observable through testing. Different structures and approaches can be utilized while implementing such solutions.

In this project, behavioral equivalence is established based on the following factors:

1. Initial conditions of each implementation.
2. Sequence of user actions.
3. State transitions needed in the test case.
4. Observable results.
5. Accessibility criteria of the test.

For instance, a button designed in accordance with the allowed Carbon component and a button that is implemented in a different manner can generate the same event when a click occurs. If both generate the expected outcome during testing under the same conditions, then they can be considered behaviorally equivalent in this test case.

Nevertheless, the fact that the behaviors of the implementation are the same does not guarantee that this implementation adheres to the design system. This fact should be proven through the structural compliance check.

Behavioral equivalence requires supporting evidence from testing.

## Evaluation Results

For each behavioral test, an evaluation will result in one of the following results:

| Result | Description |
|---|---|
| Pass | All required behavioral tests for the test case have been met. |
| Fail | At least one of the required behavioral tests was not successful. |
| Uncertain | Not sufficient test or information is available to confirm the behavior. |
| N/A | The requirement is not applicable for the test case. |

The result "Uncertain" does not mean that there is a confirmed behavioral failure. Additional information may be necessary.

## 9. Relation between behavioral evaluation results and compliance

Behavioral evaluation is performed together with structural design-system compliance check. Two checks address different questions:

- Compliance of implementation with required structural requirements of Carbon component and API.
- Correctness of implementation in terms of interactions and results that it has to provide.
- Overall evaluation of the results of the structural and behavioral checks.

Implementation can fail the structural requirements but still act as expected. This has to be distinguished from a situation when an implementation fails both structural and behavioral checks.

It is essential for the thesis since it will help to examine whether violations of design system requirements are detected incorrectly in cases when an implementation provides the required behavior.

## 10. Scope limitations

Apart from situations that were explicitly stated in the test requirements, initial evaluation will not cover the following:

- Integration with backend API.
- Handling of network failures, server side business logic.
- Complex workflows with multiple steps.
- Cross-browser compatibility.
- Performance benchmarking.
- Testing with assistive technologies.
- Behavior that is not provided by the selected Carbon component API.
- Loading and async states not included into test requirements.

Such scope limitation allows focusing on behavioral evaluation of Button, TextInput, and Checkbox.

## 11. Verifying the evidence

Verification must be done for the behavioral requirements, which should be compared with the installed IBM Carbon React package version 1.119.0 and related component API declarations.

Each verification must include the following information:

- The related component API declaration or reference.
- The test case with the initial state.
- The performed interaction.
- The expected result.
- The actual result observed.
- The final classification: Pass, Fail, Uncertain, or Not Applicable.

The findings of verifications should be recorded into the verification log of the project. If possible, verifications should be made reproducible.