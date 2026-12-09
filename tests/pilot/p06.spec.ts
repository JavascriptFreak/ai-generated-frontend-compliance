
import { test, expect } from '@playwright/test';

test('P06 / T06 — incorrect TextInput behaviour is detected', async ({
  page,
}) => {
  await page.goto('/?case=P06');

  const input = page.getByRole('textbox', {
    name: 'Username',
    exact: true,
  });

  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
  await expect(input).toHaveValue('');

  await input.fill('Alice');

  // Expected failure: the implementation does not retain the input.
  await expect(input).toHaveValue('Alice');
});
