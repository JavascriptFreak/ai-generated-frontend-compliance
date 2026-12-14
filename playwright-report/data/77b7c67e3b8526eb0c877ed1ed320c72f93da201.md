# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: p01.spec.ts >> P01 / T01 — required Carbon Button works
- Location: tests/pilot/p01.spec.ts:3:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('pilot-case')
Expected: "P01"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByTestId('pilot-case') with timeout 5000ms
  - waiting for getByTestId('pilot-case')

```

```yaml
- main:
  - text: Pilot test · P01
  - heading "Carbon Design System Test" [level=1]
  - paragraph: Carbon Button — expected implementation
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
    - text: Case context Uses the Carbon Button component and preserves the expected click behavior.
  - button "Back to research overview"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('P01 / T01 — required Carbon Button works', async ({ page }) => {
  4  |   await page.goto('/?case=P01');
> 5  |   await expect(page.getByTestId('pilot-case')).toHaveText('P01');
     |                                                ^ Error: expect(locator).toHaveText(expected) failed
  6  | 
  7  |   const button = page.getByRole('button', { name: 'Submit', exact: true });
  8  |   await expect(button).toBeVisible();
  9  |   await expect(button).toBeEnabled();
  10 | 
  11 |   await button.click();
  12 |   await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  13 |   await button.focus();
  14 |   await page.keyboard.press('Enter');
  15 |   await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  16 | });
  17 | 
```