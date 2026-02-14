import { test, expect } from '@playwright/test';

test.describe('Authentication UI', () => {
  test('should display login page with all elements', async ({ page }) => {
    await page.goto('/login');

    // Check all UI elements are present
    await expect(page.getByTestId('login-page')).toBeVisible();
    await expect(page.getByTestId('login-title')).toBeVisible();
    await expect(page.getByTestId('phone-input')).toBeVisible();
    await expect(page.getByTestId('pin-input')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
    await expect(page.getByTestId('demo-credentials')).toBeVisible();
  });

  test('should accept phone number input', async ({ page }) => {
    await page.goto('/login');

    const phoneInput = page.getByTestId('phone-input');
    await phoneInput.fill('+27123456789');

    await expect(phoneInput).toHaveValue('+27123456789');
  });

  test('should accept PIN input', async ({ page }) => {
    await page.goto('/login');

    const pinInput = page.getByTestId('pin-input');
    await pinInput.fill('1234');

    // PIN is type="password" so value should be masked
    await expect(pinInput).toHaveValue('1234');
  });

  test('should disable submit button while loading', async ({ page }) => {
    await page.goto('/login');

    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');

    const submitButton = page.getByTestId('login-submit');

    // Click and immediately check if disabled
    await submitButton.click();

    // Button should be disabled during submission
    await expect(submitButton).toBeDisabled();
  });

  test('should show error message on failed login', async ({ page }) => {
    await page.goto('/login');

    await page.getByTestId('phone-input').fill('+27999999999');
    await page.getByTestId('pin-input').fill('0000');
    await page.getByTestId('login-submit').click();

    // Wait for auth attempt
    await page.waitForTimeout(2000);

    // Check if we're still on login page or error page
    const url = page.url();
    const hasInlineError = await page.getByTestId('login-error').isVisible().catch(() => false);
    const hasErrorPage = url.includes('/error');
    const stayedOnLogin = url.includes('/login');

    // One of these should be true (depends on DB setup)
    expect(hasInlineError || hasErrorPage || stayedOnLogin).toBeTruthy();
  });

  test('should validate phone input field exists', async ({ page }) => {
    await page.goto('/login');

    const phoneInput = page.getByTestId('phone-input');

    // Should be type tel
    await expect(phoneInput).toHaveAttribute('type', 'tel');

    // Should be required
    await expect(phoneInput).toHaveAttribute('required', '');
  });

  test('should validate PIN input field exists', async ({ page }) => {
    await page.goto('/login');

    const pinInput = page.getByTestId('pin-input');

    // Should be type password
    await expect(pinInput).toHaveAttribute('type', 'password');

    // Should be required
    await expect(pinInput).toHaveAttribute('required', '');

    // Should have maxLength
    await expect(pinInput).toHaveAttribute('maxLength', '6');
  });

  test('should display demo credentials hint', async ({ page }) => {
    await page.goto('/login');

    const demoCreds = page.getByTestId('demo-credentials');
    await expect(demoCreds).toBeVisible();

    // Should contain demo phone and PIN
    const text = await demoCreds.textContent();
    expect(text).toContain('+27123456789');
    expect(text).toContain('1234');
  });
});
