# IBM Carbon API Reference

## 1\. Purpose

The purpose of this document is to document the public APIs of the chosen IBM Carbon React components for the first prototype. The descriptions of the properties, valid values, callback signature, and expected behavior to be used in determining design-system and functional equivalence will be presented.

The reference is restricted to the installed version **1.119.0** of `@carbon/react`. Below are listed the properties of each component in relation to the current prototype only.

## 2. Environment and Version

| Property             | Value              |
|----------------------|--------------------|
| Design System        | IBM Carbon Design System    |
| Framework            | React              |
| Package              | `@carbon/react`        |
| Verified Version     | `1.119.0`               |
| Components           | Button, TextInput, Checkbox |
| API Definition Source| Installed TypeScript declaration files |
| Verification Method  | Inspect package & API declaration      |

To find the version of the installed package used the command:

```bash
npm ls @carbon/react
```

Output will be similar to:

```text
@carbon/react@1.119.0
```

## 3. Button API

### 3.1 Supported Properties

| Property | Type | Allowed values or description | Compliance relevance |
|---|---|---|---|
| `kind` | `ButtonKind` | `primary`, `secondary`, `danger`, `ghost`, `danger--primary`, `danger--ghost`, `danger--tertiary`, `tertiary` | Defines the button kind |
| `size` | `ButtonSize` | `sm`, `md`, `lg`, `xl`, `2xl` | Defines the button size |
| `disabled` | `boolean` | `true`, `false` | Controls if the button is disabled |
| `href` | `string` | The destination URL in case the button operates like a link | Alters rendering and interaction behavior |
| `hasIconOnly` | `boolean` | `true`, `false` | Describes an icon-only button |
| `iconDescription` | `string` | Description of the button icon to be used for accessible purposes | Provides accessibility support for the icon |
| `dangerDescription` | `string` | The description spoken by screen readers for danger buttons | Provides accessibility support for the danger-button |
| `onClick` | React button event handler | `React.MouseEventHandler<HTMLButtonElement>` | Defines click interaction |
| `type` | Button HTML attribute | `button`, `submit`, `reset` | Defines form-related functionality |
| `children` | React node | Button content | Defines the button label |

The properties mentioned above describe the necessary API for the initial prototype, but not the entire Carbon Button API.

### 3.2 Permitted values of the variant

```ts
type ButtonKind =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'ghost'
  | 'danger--primary'
  | 'danger--ghost'
  | 'danger--tertiary'
  | 'tertiary';
```

### 3.3 Permitted values of the size

```ts
type ButtonSize =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl';
```

### 3.4 Functional Requirements
- The button must show its given label/content.
- In case of an enabled button, clicking the button must result in calling its onClick callback function, if given.
- A disabled button should not perform its usual click action.
- In case of a button of type="submit", it must maintain its form submission capability.
- If href is given, then the button must maintain its navigation capabilities.
- Icon buttons must have appropriate accessibility properties.
- The given kind/size must be from the range supported by the given version of Carbon.

## 4. TextInput API

### 4.1 Supported properties

| Property       | Type                                          | Description                                    | Relevance for compliance                 |
| -------------- | --------------------------------------------- | ---------------------------------------------- | -------------------------------------- |
| `id`           | `string`                                      | Identifies the input                           | Helps with identifying elements and labelling them |
| `labelText`    | React node                                    | Label that is visible for the input             | Helps with identifying elements          |
| `value`        | String or number, depending on the declared API| Value of the controlled input                   | Defines the value that is being displayed |
| `defaultValue` | String or number, depending on the declared API| Value of the uncontrolled input                 | Defines the default state                |
| `placeholder`  | `string`                                      | Placeholder                                     | Defines the placeholder                 |
| `type`         | `string`                                      | Input type available for the underlying input   | Defines how the input behaves            |
| `disabled`     | `boolean`                                     | Disables the input                              | Affects the way the element can be interacted with  |
| `readOnly`     | `boolean`                                     | Allows displaying the value without editing      | Affects the way the element can be interacted with  |
| `invalid`      | `boolean`                                     | Defines the invalid input                       | Controls how the invalid state is shown |
| `invalidText`  | React node                                    | Text message that is displayed for the invalid state| Communicates validation info               || `warn`           | `boolean`                                         | Warning state                                      | Control for warning                                   |
| `warnText`       | React node                                        | Text showing a warning                              | Communication about the warning                       |
| `helperText`     | React node                                        | Helper text                                        | Helps the user know how to do something               |
| `size`           | `xs`, `sm`, `md`, `lg`                            | Sizes of inputs supported by Carbon                 | Size of the input                                    |
| `onChange`       | React change event handler                        | Gets the change event of the input                  | Enables changes in the value                         |

These are the properties relevant to the planned experiment. The installed TypeScript declarations remain the authoritative source for their exact types.

### 4.2 Allowed sizes

```ts
type TextInputSize = 
  'xs' | 'sm' | 'md' | 'lg';
```

### 4.3 onChange handler signature

It uses the same React input `onChange` event handling approach that is usually used.

```ts
onChange?: React.ChangeEventHandler<HTMLInputElement>;
```

Example of usage:

```tsx
<TextInput
  id="username"
  labelText="Username"
  value={username}
  onChange={(event) => setUsername(event.target.value)} />
```
### 4.4 Behavioral Requirements

-   The input must have the expected initial or controlled value.
-   Input must cause the provided change handler to be triggered.
-   Controlled input must update the value based on changes to its `value` property.
-   Read-only input must show the value but must not allow the user to modify the value.
-   If invalid or warning states are set up, the corresponding message must be shown.
-   The label, helper text, and validation messages must be visible if needed for the task.
-   The chosen size must be among the possible sizes.

## 5. Checkbox API

### 5.1 Supported properties

| Property    | Type      | Description                            | Relevance to compliance                 |
|-------------|-----------|----------------------------------------|----------------------------------------|
| `id`        | `string`  | Unique identifier for the checkbox    | Identification and label association     |
| `labelText` | Non-null  | The checkbox's label                   | Accessible identification               |
| `decorator` | React node| Experimental decorator                | Extra visuals                          |
| `defaultChecked` | `boolean`   | Initial state                     | Initial state                          |
| `disabled`  | `boolean` | Disables the checkbox                 | Interaction                            |
| `helperText`| React node| Helper text                           | User guidance                          |
| `hideLabel` | `boolean` | Hides the label                       | Label presentation                     |
| `indeterminate` | `boolean`  | Indeterminate state                | Partial selection                      |
| `invalid`   | `boolean` | Invalid state                         | Validation presentation                |
| `warn`      | `boolean` | Warning state                         | Warning presentation                   |
| `onChange`  | Carbon    | The checkbox's onChange handler        | State management                      | checkbox change callback

This is the relevant subset of the public API. Other native input attributes, as well as other Carbon properties, may also be supported.

### 5.2 Callback signature

In the Carbon Checkbox, the change event of the React component is provided along with the object which holds the checked state and checkbox ID.

```ts
onChange?: (
  event: React.ChangeEvent<HTMLInputElement>,
  data: {
    checked: boolean;
    id: string;
  }
) => void;
```

Representative usage:

```tsx
<Checkbox
  id="accept-terms"
  labelText="Accept terms"
  defaultChecked={false}
  onChange={(event, { checked, id }) => {
    console.log(id, checked);
  }}
/>
```

### 5.3 Behavioral Requirements

- The checkbox should render its configured initial state.
- When an enabled checkbox is clicked, it should transition between checked and unchecked states.
- Change callback should return the current state of the checkbox.
- When disabled, checkbox should not accept any form of user interaction.
- Indeterminate state should persist if configured.
- Invalid and warning feedback should persist if configured.
- The label should be associated with the checkbox input element.
- An equivalent implementation should persist the same state and callback function.

## 6. Structural Compliance Rules

The following rules lay out the criteria that apply to each component structurally to start with. These rules will be applied along with the behavioral tests to prove functional equivalence.

| Rule ID  | Component   | Requirement |
| -------- | ----------- | ----------  |
| BTN-01   | Button      | Use the prescribed Carbon Button component in case the task specification asks for it. |
| BTN-02   | Button      | Set `kind` to one of the supported values in case the task asks for it. |
| BTN-03   | Button      | Set `size` to one of the supported values in case the task asks for it. |
| BTN-04   | Button      | Ensure the required clickability, disabled and navigation behavior are preserved. |
| TIN-01   | TextInput   | Use the prescribed Carbon TextInput component in case the task specification asks for it. |
| TIN-02   | TextInput   | Use the supported `size` value in case the task asks for it. |
| TIN-03   | TextInput   | Preserve the required label, value and change-handler behavior. |
| TIN-04   | TextInput   | Preserve the required disabled, readOnly and validation behavior. |
| CHK-01   | Checkbox    | Use the prescribed Carbon Checkbox component in case the task specification asks for it. |
| CHK-02   | Checkbox    | Preserve the required label and checked behavior. |
| CHK-03   | Checkbox    | Preserve the change callback checked state and ID values. |
| CHK-04   | Checkbox    | Preserve the required disabled, indeterminate and other task-specified states. |

## 7. API Verification Evidence

For ensuring reproducibility, keep the following pieces of evidence in the repository.

| Evidence ID | Evidence to Save | Purpose |
|---|---|---|
| API-E01 | Output of `npm ls @carbon/react` | Proves that the correct package version is installed |
| API-E02 | Excerpt from the Button TypeScript declaration | Proves Button props, kinds, sizes, and event types |
| API-E03 | Excerpt from the TextInput TypeScript declaration | Proves TextInput props, sizes, and change-handler type |
| API-E04 | Excerpt from the Checkbox TypeScript declaration | Proves Checkbox props and callback signature |
| API-E05 | Declarations of exports from the relevant packages | Proves that the chosen components are exported |
| API-E06 | Notes on component-level verification | Notes how each piece of API information was verified |

### 7.1 Proposed Commands

Execute the following commands from the root of your project.

**Verify the package version:**

```bash
npm ls @carbon/react
```

**Find the path to the TypeScript declaration files:**

```bash
find node_modules/@carbon/react \
  -type f \
  \( -name '*Button*.d.ts' \
  -o -name '*TextInput*.d.ts' \
  -o -name '*Checkbox*.d.ts' \)
```

**Find related API declarations:**

```bash
grep -R -n \
  -E 'ButtonKinds|ButtonSizes|TextInputProps|CheckboxProps|onChange' \
  node_modules/@carbon/react/es/components
```

The exact paths to the declaration files might differ due to package build. In case any of the commands above does not return what is expected, investigate the structure of the installed package and modify the path as necessary.

Keep in mind to save the pieces of declaration files or their screenshots to the evidence folder. Do not forget to specify the package version and the path to the source file in order to make the verification possible later.

## 8. Verification Limitations
- This reference is applicable only to @carbon/react 1.119.0.
- Property tables list only the properties selected for the experiment, not all the properties available in each component.
- Native React and HTML properties have not been covered comprehensively in this reference.
- Structural similarity does not mean that two components behave similarly.
- Behavioral similarity should be analyzed based on interaction and UI states defined for each task.
- Optional Carbon properties should not be considered mandatory unless specified in task description.
- Unverified properties and callbacks should be compared with local TypeScript declarations first.

## 9. References

1. IBM Carbon Design System, [React components overview](https://carbondesignsystem.com/components/overview/).
2. IBM Carbon Design System, [Button component](https://carbondesignsystem.com/components/button/usage/).
3. IBM Carbon Design System, [Text input component](https://carbondesignsystem.com/components/text-input/usage/).
4. IBM Carbon Design System, [Checkbox component](https://carbondesignsystem.com/components/checkbox/usage/).
5. npm, [`@carbon/react`](https://www.npmjs.com/package/%40carbon/react).
6. Carbon Design System source repository, [Button component declarations and implementation](https://github.com/carbon-design-system/carbon/tree/main/packages/react/src/components/Button).
7. Carbon Design System source repository, [Checkbox implementation](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/Checkbox/Checkbox.tsx).
