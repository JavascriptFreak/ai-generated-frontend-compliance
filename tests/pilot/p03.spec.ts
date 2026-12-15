import { test, expect } from '@playwright/test';

test('P03 / T03 — verifies the injected button interaction defect', async ({ page }) => {
  await page.goto('/?case=P03');

  const button = page.getByRole('button', {
    name: 'Submit',
    exact: true,
  });

  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();

  await button.click();

  // Negative control: clicking must not produce the success message.
  await expect(
    page.getByText('Button clicked!', { exact: true })
  ).toHaveCount(0);
});