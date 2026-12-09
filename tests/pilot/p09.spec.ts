
import { test, expect } from '@playwright/test';

test('P09 / T09 — incorrect Checkbox state behaviour is detected', async ({
  page,
}) => {
  await page.goto('/?case=P09');

  const checkbox = page.getByRole('checkbox', {
    name: 'Accept terms and conditions',
    exact: true,
  });

  await expect(checkbox).toBeVisible();
  await expect(checkbox).toBeEnabled();
  await expect(checkbox).not.toBeChecked();

  await checkbox.check();

  // Expected failure: the checkbox cannot transition to checked.
  await expect(checkbox).toBeChecked();
});
