
import { test, expect } from '@playwright/test';

test('P07 / T07 — required Carbon Checkbox changes state', async ({ page }) => {
  await page.goto('/?case=P07');

  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions',
    exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).not.toBeChecked();

  // Click Carbon's visible label instead of the hidden/styled input.
  await page
    .locator('label[for="pilot-checkbox"]')
    .click();

  await expect(checkbox).toBeChecked();

  // Click the label again to uncheck it.
  await page
    .locator('label[for="pilot-checkbox"]')
    .click();

  await expect(checkbox).not.toBeChecked();
});
