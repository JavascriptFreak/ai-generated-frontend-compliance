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
