import { test, expect } from '@playwright/test';

test('P09 / T09 — verifies the injected Checkbox state defect', async ({ page }) => {
  await page.goto('/?case=P09');

  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions',
    exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).toBeEnabled();
  await expect(checkbox).not.toBeChecked();
  await checkbox.click();

  // This negative-control test passes when the required state transition fails.
  await expect(checkbox).not.toBeChecked();
});
