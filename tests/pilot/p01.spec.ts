import { test, expect } from '@playwright/test';

test('P01 / T01 — required Carbon Button works', async ({ page }) => {
  await page.goto('/?case=P01');
  await expect(page.getByTestId('pilot-case')).toHaveText('P01');

  const button = page.getByRole('button', { name: 'Submit', exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();

  await button.click();
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');
});
