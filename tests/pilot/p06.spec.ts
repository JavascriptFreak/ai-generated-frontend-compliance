import { test, expect } from '@playwright/test';

test('P06 / T06 — verifies the injected TextInput update defect', async ({ page }) => {
  await page.goto('/?case=P06');

  const input = page.getByRole('textbox', { name: 'Username', exact: true });
  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveValue('');

  await input.fill('Alice');

  // This negative-control test passes when the entered value is not retained.
  await expect(input).toHaveValue('');
});
