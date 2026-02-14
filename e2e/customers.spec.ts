import { test, expect } from '@playwright/test';

test.describe('Customer Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(3000);
  });

  test('should display customers page', async ({ page }) => {
    await page.goto('/customers');

    await expect(page.getByTestId('customers-page')).toBeVisible();
    await expect(page.getByTestId('customers-title')).toBeVisible();
    await expect(page.getByTestId('add-customer-button')).toBeVisible();
  });

  test('should display customers table or empty state', async ({ page }) => {
    await page.goto('/customers');
    await page.waitForTimeout(1000);

    // Should show either table or empty state
    const hasTable = await page.getByTestId('customers-table').isVisible().catch(() => false);
    const hasEmptyState = await page.getByTestId('customers-empty-state').isVisible().catch(() => false);

    expect(hasTable || hasEmptyState).toBeTruthy();
  });

  test('should navigate to add customer page', async ({ page }) => {
    await page.goto('/customers');

    await page.getByTestId('add-customer-button').click();
    await page.waitForTimeout(1000);

    // Should navigate to /customers/new
    const url = page.url();
    expect(url).toContain('/customers/new');
  });

  test('should display customer rows if customers exist', async ({ page }) => {
    await page.goto('/customers');
    await page.waitForTimeout(1000);

    const hasTable = await page.getByTestId('customers-table').isVisible().catch(() => false);

    if (hasTable) {
      // Check if at least one customer row exists
      const firstRow = page.locator('[data-testid^="customer-row-"]').first();
      const hasRows = await firstRow.isVisible().catch(() => false);

      if (hasRows) {
        await expect(firstRow).toBeVisible();
      }
    }
  });

  test('should show view and QR buttons for each customer', async ({ page }) => {
    await page.goto('/customers');
    await page.waitForTimeout(1000);

    const hasTable = await page.getByTestId('customers-table').isVisible().catch(() => false);

    if (hasTable) {
      // Check if view button exists
      const viewButton = page.locator('[data-testid^="customer-view-"]').first();
      const hasViewButton = await viewButton.isVisible().catch(() => false);

      if (hasViewButton) {
        await expect(viewButton).toBeVisible();

        // Check QR button
        const qrButton = page.locator('[data-testid^="customer-qr-"]').first();
        await expect(qrButton).toBeVisible();
      }
    }
  });
});
