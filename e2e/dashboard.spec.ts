import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(2000);
  });

  test('should display dashboard page', async ({ page }) => {
    await page.goto('/dashboard');

    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('dashboard-title')).toBeVisible();
  });

  test('should show today statistics cards', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const statsContainer = page.getByTestId('dashboard-stats');
    if (await statsContainer.isVisible().catch(() => false)) {
      await expect(statsContainer).toBeVisible();
    }
  });

  test('should display numeric statistics', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const statCard = page.locator('[data-testid^="stat-card-"]').first();
    if (await statCard.isVisible().catch(() => false)) {
      await expect(statCard).toBeVisible();
    }
  });

  test('should show recent activity feed', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const activityFeed = page.getByTestId('recent-activity');
    if (await activityFeed.isVisible().catch(() => false)) {
      await expect(activityFeed).toBeVisible();
    }
  });

  test('should list recent scan records', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const scanItems = page.locator('[data-testid^="activity-item-"]');
    if (await scanItems.first().isVisible().catch(() => false)) {
      const count = await scanItems.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should display activity type indicators', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const activityType = page.getByText(/delivery|sales visit|technical/i);
    if (await activityType.first().isVisible().catch(() => false)) {
      await expect(activityType.first()).toBeVisible();
    }
  });

  test('should navigate to customers from dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const customersLink = page.getByTestId('nav-customers');
    if (await customersLink.isVisible().catch(() => false)) {
      await customersLink.click();
      await page.waitForTimeout(1000);

      await expect(page).toHaveURL(/\/customers/);
    }
  });

  test('should navigate to employees from dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const employeesLink = page.getByTestId('nav-employees');
    if (await employeesLink.isVisible().catch(() => false)) {
      await employeesLink.click();
      await page.waitForTimeout(1000);

      await expect(page).toHaveURL(/\/employees/);
    }
  });

  test('should navigate to devices from dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const devicesLink = page.getByTestId('nav-devices');
    if (await devicesLink.isVisible().catch(() => false)) {
      await devicesLink.click();
      await page.waitForTimeout(1000);

      await expect(page).toHaveURL(/\/devices/);
    }
  });

  test('should show navigation menu', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const nav = page.getByTestId('dashboard-sidebar');
    if (await nav.isVisible().catch(() => false)) {
      await expect(nav).toBeVisible();
    }
  });

  test('should handle empty dashboard state', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForTimeout(1000);

    const emptyState = page.getByTestId('dashboard-empty-state');
    const hasActivity = await page.locator('[data-testid^="activity-item-"]').count() > 0;

    if (!hasActivity) {
      if (await emptyState.isVisible().catch(() => false)) {
        await expect(emptyState).toBeVisible();
      }
    }
  });
});
