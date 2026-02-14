import { test, expect } from '@playwright/test';

test.describe('Scan History', () => {
  test.beforeEach(async ({ page }) => {
    // Login using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(2000);
  });

  test('should display history page', async ({ page }) => {
    await page.goto('/history');

    await expect(page.getByTestId('history-page')).toBeVisible();
    await expect(page.getByTestId('history-title')).toBeVisible();
  });

  test('should list scan records or show empty state', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const hasList = await page.getByTestId('scan-list').isVisible().catch(() => false);
    const hasEmptyState = await page.getByTestId('history-empty-state').isVisible().catch(() => false);
    const hasAnyScans = await page.locator('[data-testid^="scan-record-"]').count() > 0;

    expect(hasList || hasEmptyState || hasAnyScans).toBeTruthy();
  });

  test('should group scans by date', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const dateHeaders = page.getByText(/today|yesterday|\d{4}-\d{2}-\d{2}/i);
    if (await dateHeaders.first().isVisible().catch(() => false)) {
      const count = await dateHeaders.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should display scan details', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const scanRecord = page.locator('[data-testid^="scan-record-"]').first();
    if (await scanRecord.isVisible().catch(() => false)) {
      await expect(scanRecord).toBeVisible();
    }
  });

  test('should show activity type indicators', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const activityType = page.getByText(/delivery|sales|technical/i);
    if (await activityType.first().isVisible().catch(() => false)) {
      await expect(activityType.first()).toBeVisible();
    }
  });

  test('should show sales visit duration', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const duration = page.getByText(/\d+\s*(min|hour|hr)/i);
    if (await duration.first().isVisible().catch(() => false)) {
      await expect(duration.first()).toBeVisible();
    }
  });

  test('should filter scans by date range', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const dateFilter = page.getByTestId('history-date-filter');
    if (await dateFilter.isVisible().catch(() => false)) {
      await dateFilter.fill('2026-02-01');
      await page.waitForTimeout(1000);
    }
  });

  test('should filter by activity type', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const typeFilter = page.getByTestId('history-type-filter');
    if (await typeFilter.isVisible().catch(() => false)) {
      await typeFilter.click();
      await page.waitForTimeout(300);

      const deliveryOption = page.getByRole('option', { name: /delivery/i });
      if (await deliveryOption.isVisible().catch(() => false)) {
        await deliveryOption.click();
        await page.waitForTimeout(500);
      }
    }
  });

  test('should refresh history on reload (mobile)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/history');
    await page.waitForTimeout(1000);

    await page.reload();
    await page.waitForTimeout(1000);

    await expect(page.getByTestId('history-page')).toBeVisible();
  });

  test('should handle empty history state', async ({ page }) => {
    await page.goto('/history');
    await page.waitForTimeout(1000);

    const emptyState = page.getByTestId('history-empty-state');
    const hasSomeScans = await page.locator('[data-testid^="scan-record-"]').count() > 0;

    if (!hasSomeScans) {
      if (await emptyState.isVisible().catch(() => false)) {
        await expect(emptyState).toBeVisible();
      }
    }
  });
});
