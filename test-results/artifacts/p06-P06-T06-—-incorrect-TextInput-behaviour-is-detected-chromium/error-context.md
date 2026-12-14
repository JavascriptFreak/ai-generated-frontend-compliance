# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: p06.spec.ts >> P06 / T06 — incorrect TextInput behaviour is detected
- Location: tests/pilot/p06.spec.ts:4:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('textbox', { name: 'Username', exact: true })
Expected: "Alice"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByRole('textbox', { name: 'Username', exact: true }) with timeout 5000ms
  - waiting for getByRole('textbox', { name: 'Username', exact: true })
    14 × locator resolved to <input value="" type="text" id="username" class="cds--text-input" title="Enter your username" placeholder="Enter your username"/>
       - unexpected value ""

```

```yaml
- textbox "Username":
  - /placeholder: Enter your username
```

# Test source

```ts
  1  | 
  2  | import { test, expect } from '@playwright/test';
  3  | 
  4  | test('P06 / T06 — incorrect TextInput behaviour is detected', async ({
  5  |   page,
  6  | }) => {
  7  |   await page.goto('/?case=P06');
  8  | 
  9  |   const input = page.getByRole('textbox', {
  10 |     name: 'Username',
  11 |     exact: true,
  12 |   });
  13 | 
  14 |   await expect(input).toBeVisible();
  15 |   await expect(input).toBeEnabled();
  16 |   await expect(input).toHaveValue('');
  17 | 
  18 |   await input.fill('Alice');
  19 | 
  20 |   // Expected failure: the implementation does not retain the input.
> 21 |   await expect(input).toHaveValue('Alice');
     |                       ^ Error: expect(locator).toHaveValue(expected) failed
  22 | });
  23 | 
```