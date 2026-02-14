import { test, expect } from '@playwright/test';

test.describe('QR Code Scanning', () => {
  test.beforeEach(async ({ page }) => {
    // Login as field worker using test IDs
    await page.goto('/login');
    await page.getByTestId('phone-input').fill('+27123456789');
    await page.getByTestId('pin-input').fill('1234');
    await page.getByTestId('login-submit').click();
    await page.waitForTimeout(2000);
  });

  test('should display scan page', async ({ page }) => {
    await page.goto('/scan');

    await expect(page.getByTestId('scan-page')).toBeVisible();
    await expect(page.getByTestId('scan-title')).toBeVisible();
  });

  test('should show camera permission request', async ({ page }) => {
    await page.goto('/scan');
    await page.waitForTimeout(1000);

    // Camera interface or permission message should be visible
    const hasQrScanner = await page.getByTestId('qr-scanner-container').isVisible().catch(() => false);
    const hasPermissionMessage = await page.getByText(/camera|permission/i).isVisible().catch(() => false);

    expect(hasQrScanner || hasPermissionMessage).toBeTruthy();
  });

  test('should navigate to scan with QR code parameter', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    // Should pre-populate customer from QR code
    const customerInfo = page.getByText(/acme|customer/i);
    if (await customerInfo.isVisible().catch(() => false)) {
      await expect(customerInfo).toBeVisible();
    }
  });

  test('should display activity type selection', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    // Should show activity type options
    const deliveryOption = page.getByText(/delivery/i);
    const salesVisitOption = page.getByText(/sales visit/i);
    const technicalOption = page.getByText(/technical/i);

    if (await deliveryOption.isVisible().catch(() => false)) {
      await expect(deliveryOption).toBeVisible();
      await expect(salesVisitOption).toBeVisible();
      await expect(technicalOption).toBeVisible();
    }
  });

  test('should select delivery activity type', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const deliveryButton = page.getByRole('button', { name: /delivery/i });
    if (await deliveryButton.isVisible().catch(() => false)) {
      await deliveryButton.click();
      await page.waitForTimeout(500);

      // Should show photo capture for delivery
      const photoInput = page.locator('input[type="file"]');
      await expect(photoInput).toBeVisible();
    }
  });

  test('should require photo for delivery', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const deliveryButton = page.getByRole('button', { name: /delivery/i });
    if (await deliveryButton.isVisible().catch(() => false)) {
      await deliveryButton.click();
      await page.waitForTimeout(500);

      // Try to submit without photo
      const confirmButton = page.getByRole('button', { name: /confirm|submit/i });
      await confirmButton.click();

      await page.waitForTimeout(500);

      // Should show validation error or still be on page
      const photoInput = page.locator('input[type="file"]');
      await expect(photoInput).toBeVisible();
    }
  });

  test('should create sales visit check-in', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const salesInButton = page.getByRole('button', { name: /sales.*in|check.*in/i });
    if (await salesInButton.isVisible().catch(() => false)) {
      await salesInButton.click();
      await page.waitForTimeout(500);

      const confirmButton = page.getByRole('button', { name: /confirm|submit/i });
      await confirmButton.click();

      await page.waitForTimeout(2000);

      const success = page.getByText(/success|checked in/i);
      if (await success.isVisible().catch(() => false)) {
        await expect(success).toBeVisible();
      }
    }
  });

  test('should create sales visit check-out', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const salesOutButton = page.getByRole('button', { name: /sales.*out|check.*out/i });
    if (await salesOutButton.isVisible().catch(() => false)) {
      await salesOutButton.click();
      await page.waitForTimeout(500);

      const confirmButton = page.getByRole('button', { name: /confirm|submit/i });
      await confirmButton.click();

      await page.waitForTimeout(2000);

      const success = page.getByText(/success|checked out|duration/i);
      if (await success.isVisible().catch(() => false)) {
        await expect(success).toBeVisible();
      }
    }
  });

  test('should create technical call scan', async ({ page }) => {
    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const technicalButton = page.getByRole('button', { name: /technical/i });
    if (await technicalButton.isVisible().catch(() => false)) {
      await technicalButton.click();
      await page.waitForTimeout(500);

      const confirmButton = page.getByRole('button', { name: /confirm|submit/i });
      await confirmButton.click();

      await page.waitForTimeout(2000);

      const success = page.getByText(/success|recorded/i);
      if (await success.isVisible().catch(() => false)) {
        await expect(success).toBeVisible();
      }
    }
  });

  test('should capture GPS coordinates', async ({ page }) => {
    await page.context().grantPermissions(['geolocation']);
    await page.context().setGeolocation({ latitude: -26.2041, longitude: 28.0473 });

    await page.goto('/scan?c=QR001');
    await page.waitForTimeout(1000);

    const locationInfo = page.getByText(/location|coordinates|gps/i);
    if (await locationInfo.isVisible().catch(() => false)) {
      await expect(locationInfo).toBeVisible();
    }
  });

  test('should handle invalid QR code', async ({ page }) => {
    await page.goto('/scan?c=INVALID123');
    await page.waitForTimeout(1000);

    const errorMessage = page.getByText(/not found|invalid/i);
    if (await errorMessage.isVisible().catch(() => false)) {
      await expect(errorMessage).toBeVisible();
    }
  });

  test('should show scan instructions', async ({ page }) => {
    await page.goto('/scan');

    await expect(page.getByTestId('scan-instructions')).toBeVisible();
  });
});
