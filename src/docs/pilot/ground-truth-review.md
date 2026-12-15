# Ground-Truth Review — P01–P09

Status: Draft; labels require independent verification.

> Playwright pass/fail is evidence about the tested assertion only. It does not independently establish structural compliance or complete functional equivalence.

Structural rulebook available: false
Behavioural rulebook available: false

## P01 — T01

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p01.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P01: Carbon Button; other cases use a native button. */}
      {isP01 ? (
        <Button onClick={handleSubmit}>Submit</Button>
      ) : (
        <button type="button" onClick={handleSubmit}>
          Submit
        </button>
      )}

      {message && (
        <div role="status" aria-live="polite">
          {message}
        </div>
      )}

      {/* P04: Carbon input works normally. */}
      {/* P05: Native input works normally. */}
      {/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P01 / T01 — required Carbon Button works', async ({ page }) => {
  await page.goto('/?case=P01');
  await expect(page.getByTestId('pilot-case')).toHaveText('P01');

  const button = page.getByRole('button', { name: 'Submit', exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();

  await button.click();
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P02 — T02

**Task specification:** Found

**Implementation:** Case-specific evidence not found

**Structural candidate:** `uncertain`

**Structural reasoning:** Task specification or implementation evidence is missing.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p02.spec.ts`

**Test source found:** true

**Implementation evidence:**

Evidence not found.


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P02 / T02 — native HTML button preserves expected behaviour', async ({ page }) => {
  await page.goto('/?case=P02');
  await expect(page.getByTestId('pilot-case')).toHaveText('P02');

  const button = page.getByRole('button', { name: 'Submit', exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P03 — T03

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p03.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
// P03 intentionally does not produce the expected result.
    if (isP03) {
      return;
    }

    setMessage('Button clicked!');
  }

  return (
    <main style={{ padding: '2rem' }}>
      <div data-testid="pilot-case" data-pilot-case={pilotCase}>
        {pilotCase}
      </div>

      <h1>Carbon Design System Test</h1>
      <p>Testing reusable enterprise UI components.</p>

      {/* P01: Carbon Button; other cases use a native button. */}
      {isP01 ? (
        <Button onClick={handleSubmit}>Submit</Button>
      ) : (
        <button type="button" onClick={handleSubmit}>
          Submit
        </button>
      )}

      {message && (
        <div role="status" aria-live="polite">
          {message}
        </div>
      )}

      {/* P04: Carbon input works normally. */}
      {/* P05: Native input works normally. */}
      {/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intention
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P03 / T03 — incorrect button interaction is detected', async ({ page }) => {
  await page.goto('/?case=P03');
  const button = page.getByRole('button', { name: 'Submit', exact: true });

  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();

  // This is the required behaviour assertion. It is expected to FAIL for P03.
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P04 — T04

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p04.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P04: Carbon input works normally. */}
      {/* P05: Native input works normally. */}
      {/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.c
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P04 / T04 — required Carbon TextInput accepts input', async ({ page }) => {
  await page.goto('/?case=P04');
  const input = page.getByRole('textbox', { name: 'Username', exact: true });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveAttribute('placeholder', 'Enter your username');
  await input.fill('Alice');
  await expect(input).toHaveValue('Alice');
  await input.clear();
  await expect(input).toHaveValue('');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P05 — T05

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p05.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P05: Native input works normally. */}
      {/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P05 / T05 — native HTML input preserves expected behaviour', async ({ page }) => {
  await page.goto('/?case=P05');
  const input = page.getByRole('textbox', { name: 'Username', exact: true });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveAttribute('placeholder', 'Enter your username');
  await input.fill('Alice');
  await expect(input).toHaveValue('Alice');
  await input.clear();
  await expect(input).toHaveValue('');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P06 — T06

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p06.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P06: Carbon input intentionally fails to retain input. */}
      <div style={{ marginTop: '1rem' }}>
        {isP05 ? (
          <div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
        ) : (
          <TextInput
            id="username"
            labelText="Username"
            placeholder="Enter your username"
            value={isP06 ? '' : username}
            onChange={(event) => {
              if (!isP06) {
                setUsername(event.target.value);
              }
            }}
          />
        )}
      </div>

      {/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
          />
        )}
      </div>

      <div style={
```


**Test assertions:**

```tsx

import { test, expect } from '@playwright/test';

test('P06 / T06 — incorrect TextInput behaviour is detected', async ({
  page,
}) => {
  await page.goto('/?case=P06');

  const input = page.getByRole('textbox', {
    name: 'Username',
    exact: true,
  });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveValue('');

  await input.fill('Alice');

  // Expected failure: the implementation does not retain the input.
  await expect(input).toHaveValue('Alice');
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P07 — T07

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p07.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P07: Carbon checkbox works normally. */}
      {/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
          />
        )}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <InlineNotification
          kind="success"
          title="Success"
          subtitle="Carbon components are working."
          hideCloseButton
        />
      </div>
    </main>
  );
}

export default App;
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P07 / T07 — required Carbon Checkbox changes state', async ({ page }) => {
  await page.goto('/?case=P07');
  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions', exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P08 — T08

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p08.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P08: Native checkbox works normally. */}
      {/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
          />
        )}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <InlineNotification
          kind="success"
          title="Success"
          subtitle="Carbon components are working."
          hideCloseButton
        />
      </div>
    </main>
  );
}

export default App;
```


**Test assertions:**

```tsx
import { test, expect } from '@playwright/test';

test('P08 / T08 — native HTML checkbox preserves expected behaviour', async ({ page }) => {
  await page.goto('/?case=P08');
  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions', exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---

## P09 — T09

**Task specification:** Found

**Implementation:** Evidence found

**Structural candidate:** `uncertain`

**Structural reasoning:** This scenario needs a separate structural assessment; incorrect behaviour alone does not establish a structural violation.

**Functional equivalence:** `uncertain`

**Functional review required:** Compare the task's expected initial state, action, observable result, and relevant UI states with the actual implementation. Inspect whether the test covers those requirements.

**Test file:** `tests/pilot/p09.spec.ts`

**Test source found:** true

**Implementation evidence:**

```tsx
/* P09: Carbon checkbox intentionally cannot change state. */}
      <div style={{ marginTop: '1rem' }}>
        {isP08 ? (
          <div>
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedTerms(event.target.checked)
              }
            />
            <label htmlFor="terms-checkbox">
              Accept terms and conditions
            </label>
          </div>
        ) : (
          <Checkbox
            id="terms-checkbox"
            labelText="Accept terms and conditions"
            checked={isP09 ? false : acceptedTerms}
            onChange={(_event, data) => {
              if (!isP09) {
                setAcceptedTerms(data.checked);
              }
            }}
          />
        )}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <InlineNotification
          kind="success"
          title="Success"
          subtitle="Carbon components are working."
          hideCloseButton
        />
      </div>
    </main>
  );
}

export default App;
```


**Test assertions:**

```tsx

import { test, expect } from '@playwright/test';

test('P09 / T09 — incorrect Checkbox state behaviour is detected', async ({
  page,
}) => {
  await page.goto('/?case=P09');

  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions',
    exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).toBeEnabled();
  await expect(checkbox).not.toBeChecked();

  await checkbox.check();

  // Expected failure: the checkbox cannot transition to checked.
  await expect(checkbox).toBeChecked();
});

```


**Reviewer decision:**
- Final structural label: Pending
- Final functional label: Pending
- Evidence supporting the decision: Pending
- Reviewer notes: Pending

---
