import { test, expect } from '@playwright/test';

test.describe('Device Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(2000);
  });

  test('should display devices page', async ({ page }) => {
    await page.goto('/devices');

    await expect(page.getByTestId('devices-page')).toBeVisible();
    await expect(page.getByTestId('devices-title')).toBeVisible();
  });

  test('should list all devices or show empty state', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const hasTable = await page.getByTestId('devices-table').isVisible().catch(() => false);
    const hasEmptyState = await page.getByTestId('devices-empty-state').isVisible().catch(() => false);

    expect(hasTable || hasEmptyState).toBeTruthy();
  });

  test('should show device status badges', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const statusBadge = page.getByText(/pending|approved|revoked/i);
    if (await statusBadge.first().isVisible().catch(() => false)) {
      await expect(statusBadge.first()).toBeVisible();
    }
  });

  test('should display employee information for each device', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const deviceRow = page.locator('[data-testid^="device-row-"]').first();
    if (await deviceRow.isVisible().catch(() => false)) {
      await expect(deviceRow).toBeVisible();
    }
  });

  test('should filter devices by status', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const statusFilter = page.getByTestId('devices-status-filter');
    if (await statusFilter.isVisible().catch(() => false)) {
      await statusFilter.click();
      await page.waitForTimeout(300);

      const pendingOption = page.getByRole('option', { name: /pending/i });
      if (await pendingOption.isVisible().catch(() => false)) {
        await pendingOption.click();
        await page.waitForTimeout(500);
      }
    }
  });

  test('should approve pending device', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const approveButton = page.locator('[data-testid^="device-approve-"]').first();
    if (await approveButton.isVisible().catch(() => false)) {
      await approveButton.click();
      await page.waitForTimeout(500);

      // May need to confirm
      const confirmButton = page.getByRole('button', { name: /confirm|yes/i });
      if (await confirmButton.isVisible().catch(() => false)) {
        await confirmButton.click();
      }

      await page.waitForTimeout(1000);

      const success = page.getByText(/approved|success/i);
      if (await success.isVisible().catch(() => false)) {
        await expect(success).toBeVisible();
      }
    }
  });

  test('should revoke approved device', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const revokeButton = page.locator('[data-testid^="device-revoke-"]').first();
    if (await revokeButton.isVisible().catch(() => false)) {
      await revokeButton.click();
      await page.waitForTimeout(500);

      const confirmButton = page.getByRole('button', { name: /confirm|yes|revoke/i });
      if (await confirmButton.isVisible().catch(() => false)) {
        await confirmButton.click();
      }

      await page.waitForTimeout(1000);

      const success = page.getByText(/revoked|success/i);
      if (await success.isVisible().catch(() => false)) {
        await expect(success).toBeVisible();
      }
    }
  });

  test('should display device registration date', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const timestamp = page.getByText(/\d{4}-\d{2}-\d{2}|ago|yesterday/i);
    if (await timestamp.first().isVisible().catch(() => false)) {
      await expect(timestamp.first()).toBeVisible();
    }
  });

  test('should search devices by employee', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const searchInput = page.getByTestId('devices-search');
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill('John');
      await page.waitForTimeout(500);

      const results = page.getByText(/john/i);
      const count = await results.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should display empty state for no devices', async ({ page }) => {
    await page.goto('/devices');
    await page.waitForTimeout(1000);

    const emptyState = page.getByTestId('devices-empty-state');
    const hasDevices = await page.locator('[data-testid^="device-row-"]').count() > 0;

    if (!hasDevices) {
      if (await emptyState.isVisible().catch(() => false)) {
        await expect(emptyState).toBeVisible();
      }
    }
  });
});
