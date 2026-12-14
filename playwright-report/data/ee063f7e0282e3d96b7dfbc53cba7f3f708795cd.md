# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: p02.spec.ts >> P02 / T02 — native HTML button preserves expected behaviour
- Location: tests/pilot/p02.spec.ts:3:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('pilot-case')
Expected: "P02"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByTestId('pilot-case') with timeout 5000ms
  - waiting for getByTestId('pilot-case')

```

```yaml
- main:
  - text: Pilot test · P02
  - heading "Carbon Design System Test" [level=1]
  - paragraph: Native button — behavior preserved
  - heading "Test implementation" [level=2]
  - paragraph: Interact with the example to inspect its behavior.
  - heading "Button interaction" [level=3]
  - button "Submit"
  - heading "Text input" [level=3]
  - text: Username
  - textbox "Username":
    - /placeholder: Enter your username
  - alert
  - heading "Checkbox interaction" [level=3]
  - checkbox "Accept terms and conditions"
  - text: Accept terms and conditions
  - status:
    - img "info icon"
    - text: Case context A native button preserves behavior but does not use the required Carbon component.
  - button "Back to research overview"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('P02 / T02 — native HTML button preserves expected behaviour', async ({ page }) => {
  4  |   await page.goto('/?case=P02');
> 5  |   await expect(page.getByTestId('pilot-case')).toHaveText('P02');
     |                                                ^ Error: expect(locator).toHaveText(expected) failed
  6  | 
  7  |   const button = page.getByRole('button', { name: 'Submit', exact: true });
  8  |   await expect(button).toBeVisible();
  9  |   await expect(button).toBeEnabled();
  10 |   await button.click();
  11 |   await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  12 | 
  13 |   await button.focus();
  14 |   await page.keyboard.press('Enter');
  15 |   await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  16 | });
  17 | 
```