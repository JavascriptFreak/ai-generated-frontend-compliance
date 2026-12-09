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
