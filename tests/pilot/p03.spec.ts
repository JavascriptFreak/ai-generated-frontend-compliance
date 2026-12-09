import { test, expect } from '@playwright/test';

test('P03 / T03 — incorrect button interaction is detected', async ({ page }) => {
  await page.goto('/?case=P03');
  const button = page.getByRole('button', { name: 'Submit', exact: true });

  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();

  // This is the required behaviour assertion. It is expected to FAIL for P03.
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
});
