# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: p03.spec.ts >> P03 / T03 — incorrect button interaction is detected
- Location: tests/pilot/p03.spec.ts:3:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByText('Button clicked!', { exact: true })
Expected: "Button clicked!"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByText('Button clicked!', { exact: true }) with timeout 5000ms
  - waiting for getByText('Button clicked!', { exact: true })

```

```yaml
- main:
  - text: P03
  - heading "Carbon Design System Test" [level=1]
  - paragraph: Testing reusable enterprise UI components.
  - button "Submit"
  - text: Username
  - textbox "Username":
    - /placeholder: Enter your username
  - alert
  - checkbox "Accept terms and conditions"
  - text: Accept terms and conditions
  - status:
    - img "success icon"
    - text: Success Carbon components are working.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('P03 / T03 — incorrect button interaction is detected', async ({ page }) => {
  4  |   await page.goto('/?case=P03');
  5  |   const button = page.getByRole('button', { name: 'Submit', exact: true });
  6  | 
  7  |   await expect(button).toBeVisible();
  8  |   await expect(button).toBeEnabled();
  9  |   await button.click();
  10 | 
  11 |   // This is the required behaviour assertion. It is expected to FAIL for P03.
> 12 |   await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
     |                                                                    ^ Error: expect(locator).toHaveText(expected) failed
  13 | });
  14 | 
```