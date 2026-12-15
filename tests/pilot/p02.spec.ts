import { test, expect } from '@playwright/test';

test('P02 / T02 — native HTML button preserves expected behaviour', async ({ page }) => {
  await page.goto('/?case=P02');
  await expect(page.getByTestId('pilot-case')).toHaveText('P02');

  const button = page.getByRole('button', { name: 'Submit', exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  // await button.click();
  // await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');

  // await button.focus();
  // await page.keyboard.press('Enter');
  // await expect(page.getByText('Button clicked!', { exact: true })).toHaveText('Button clicked!');

  // First verify pointer activation.
  await button.click();
  await expect(
    page.getByText('Button clicked!', { exact: true })
  ).toHaveText('Button clicked!');

  // Reset the page so the keyboard test starts clean.
  await page.reload();

  const keyboardButton = page.getByRole('button', {
    name: 'Submit',
    exact: true,
  });

  await keyboardButton.focus();
  await expect(keyboardButton).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(
    page.getByText('Button clicked!', { exact: true })
  ).toHaveText('Button clicked!');
});
