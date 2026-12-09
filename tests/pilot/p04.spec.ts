import { test, expect } from '@playwright/test';

test('P04 / T04 — required Carbon TextInput accepts input', async ({ page }) => {
  await page.goto('/?case=P04');
  const input = page.getByRole('textbox', { name: 'Username', exact: true });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveAttribute('placeholder', 'Enter your username');
  await input.fill('Alice');
  await expect(input).toHaveValue('Alice');
  await input.clear();
  await expect(input).toHaveValue('');
});
