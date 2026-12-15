import { test, expect } from '@playwright/test';

test('P05 / T05 — native HTML input preserves expected behaviour', async ({ page }) => {
  await page.goto('/?case=P05');
  const input = page.getByRole('textbox', { name: 'Username', exact: true });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveAttribute('placeholder', 'Enter your username');
  await input.fill('Alice');
  await expect(input).toHaveValue('Alice');
  await input.clear();
  await expect(input).toHaveValue('');
});
