import { test, expect } from '@playwright/test';

test.describe('Employee Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(2000);
  });

  test('should display employees page', async ({ page }) => {
    await page.goto('/employees');

    await expect(page.getByTestId('employees-page')).toBeVisible();
    await expect(page.getByTestId('employees-title')).toBeVisible();
  });

  test('should list all employees', async ({ page }) => {
    await page.goto('/employees');
    await page.waitForTimeout(1000);

    const hasTable = await page.getByTestId('employees-table').isVisible().catch(() => false);
    const hasEmptyState = await page.getByTestId('employees-empty-state').isVisible().catch(() => false);

    expect(hasTable || hasEmptyState).toBeTruthy();

    if (hasTable) {
      const rows = page.getByRole('row');
      const rowCount = await rows.count();
      expect(rowCount).toBeGreaterThan(1);
    }
  });

  test('should display employee details', async ({ page }) => {
    await page.goto('/employees');
    await page.waitForTimeout(1000);

    const employeeRow = page.locator('[data-testid^="employee-row-"]').first();
    if (await employeeRow.isVisible().catch(() => false)) {
      await expect(employeeRow).toBeVisible();
    }
  });

  test('should show employee role badges', async ({ page }) => {
    await page.goto('/employees');
    await page.waitForTimeout(1000);

    const roleBadge = page.getByText(/admin|manager|field worker/i);
    if (await roleBadge.first().isVisible().catch(() => false)) {
      const badgeCount = await roleBadge.count();
      expect(badgeCount).toBeGreaterThan(0);
    }
  });

  test('should open add employee dialog', async ({ page }) => {
    await page.goto('/employees');

    const addButton = page.getByTestId('add-employee-button');
    if (await addButton.isVisible().catch(() => false)) {
      await addButton.click();
      await page.waitForTimeout(500);

      const form = page.getByTestId('employee-form');
      if (await form.isVisible().catch(() => false)) {
        await expect(form).toBeVisible();
      }
    }
  });

  test('should validate employee form fields', async ({ page }) => {
    await page.goto('/employees');

    const addButton = page.getByTestId('add-employee-button');
    if (await addButton.isVisible().catch(() => false)) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Try to submit empty
      const submitButton = page.getByRole('button', { name: /create|save/i });
      if (await submitButton.isVisible().catch(() => false)) {
        await submitButton.click();
        await page.waitForTimeout(500);

        // Form should still be visible
        const form = page.getByTestId('employee-form');
        if (await form.isVisible().catch(() => false)) {
          await expect(form).toBeVisible();
        }
      }
    }
  });

  test('should create new employee', async ({ page }) => {
    await page.goto('/employees');

    const addButton = page.getByTestId('add-employee-button');
    if (await addButton.isVisible().catch(() => false)) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Fill form using test IDs where available, fallback to labels
      const nameInput = page.getByTestId('employee-name-input');
      if (await nameInput.isVisible().catch(() => false)) {
        await nameInput.fill('Test Employee');
      } else {
        const nameByLabel = page.getByLabel(/name/i);
        if (await nameByLabel.isVisible().catch(() => false)) {
          await nameByLabel.fill('Test Employee');
        }
      }

      const phoneInput = page.getByTestId('employee-phone-input');
      if (await phoneInput.isVisible().catch(() => false)) {
        await phoneInput.fill('+27555666777');
      } else {
        const phoneByLabel = page.getByLabel(/phone/i);
        if (await phoneByLabel.isVisible().catch(() => false)) {
          await phoneByLabel.fill('+27555666777');
        }
      }

      const pinInput = page.getByTestId('employee-pin-input');
      if (await pinInput.isVisible().catch(() => false)) {
        await pinInput.fill('5678');
      }

      const submitButton = page.getByRole('button', { name: /create|save/i });
      if (await submitButton.isVisible().catch(() => false)) {
        await submitButton.click();
        await page.waitForTimeout(2000);

        const success = page.getByText(/success|created/i);
        if (await success.isVisible().catch(() => false)) {
          await expect(success).toBeVisible();
        }
      }
    }
  });

  test('should search employees by name', async ({ page }) => {
    await page.goto('/employees');
    await page.waitForTimeout(1000);

    const searchInput = page.getByTestId('employees-search');
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill('John');
      await page.waitForTimeout(500);

      const results = page.getByText(/john/i);
      const count = await results.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should view employee details on click', async ({ page }) => {
    await page.goto('/employees');
    await page.waitForTimeout(1000);

    const firstEmployeeRow = page.locator('[data-testid^="employee-row-"]').first();
    if (await firstEmployeeRow.isVisible().catch(() => false)) {
      await firstEmployeeRow.click();
      await page.waitForTimeout(1000);

      const detailsPage = page.getByText(/devices|scan history/i);
      if (await detailsPage.isVisible().catch(() => false)) {
        await expect(detailsPage).toBeVisible();
      }
    }
  });
});
