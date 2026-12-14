# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: p09.spec.ts >> P09 / T09 — incorrect Checkbox state behaviour is detected
- Location: tests/pilot/p09.spec.ts:4:1

# Error details

```
Error: locator.check: Clicking the checkbox did not change its state
Call log:
  - waiting for getByRole('checkbox', { name: 'Accept terms and conditions', exact: true })
    - locator resolved to <input type="checkbox" id="terms-checkbox" class="cds--checkbox"/>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action
    - click action done
    - waiting for scheduled navigations to finish
    - navigations have finished

```

# Page snapshot

```yaml
- main [ref=e3]:
  - generic [ref=e4]: P09
  - heading "Carbon Design System Test" [level=1] [ref=e5]
  - paragraph [ref=e6]: Testing reusable enterprise UI components.
  - button "Submit" [ref=e7]
  - generic [ref=e9]:
    - generic [ref=e10]: Username
    - generic [ref=e12]:
      - textbox "Username" [ref=e13]:
        - /placeholder: Enter your username
      - alert
  - generic [ref=e15]:
    - checkbox "Accept terms and conditions" [active] [ref=e16]
    - generic [ref=e17]: Accept terms and conditions
  - status [ref=e20]:
    - generic [ref=e21]:
      - img "success icon" [ref=e22]
      - generic [ref=e25]:
        - generic [ref=e26]: Success
        - generic [ref=e27]: Carbon components are working.
```

# Test source

```ts
  1  | 
  2  | import { test, expect } from '@playwright/test';
  3  | 
  4  | test('P09 / T09 — incorrect Checkbox state behaviour is detected', async ({
  5  |   page,
  6  | }) => {
  7  |   await page.goto('/?case=P09');
  8  | 
  9  |   const checkbox = page.getByRole('checkbox', {
  10 |     name: 'Accept terms and conditions',
  11 |     exact: true,
  12 |   });
  13 | 
  14 |   await expect(checkbox).toBeVisible();
  15 |   await expect(checkbox).toBeEnabled();
  16 |   await expect(checkbox).not.toBeChecked();
  17 | 
> 18 |   await checkbox.check();
     |                  ^ Error: locator.check: Clicking the checkbox did not change its state
  19 | 
  20 |   // Expected failure: the checkbox cannot transition to checked.
  21 |   await expect(checkbox).toBeChecked();
  22 | });
  23 | 
```