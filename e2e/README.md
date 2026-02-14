# End-to-End Testing Guide

This directory contains comprehensive end-to-end tests for the Field Operations Tracker application using Playwright and Mockoon.

## 📋 Test Coverage

### Test Suites

1. **auth.spec.ts** - Authentication & Authorization
   - Login page display
   - Form validation (phone number, PIN)
   - Invalid credentials handling
   - Successful login flow
   - Session persistence
   - Logout functionality

2. **customers.spec.ts** - Customer Management
   - Customer listing
   - Add new customer
   - Form validation
   - Search/filter customers
   - View customer details
   - QR code display and download
   - Update customer information
   - Customer scan history

3. **scan.spec.ts** - QR Code Scanning
   - Scan page display
   - Camera permission handling
   - QR code parameter handling
   - Activity type selection
   - Delivery with photo capture
   - Sales visit check-in/check-out
   - Technical call logging
   - GPS coordinate capture
   - Invalid QR code handling

4. **history.spec.ts** - Scan History
   - History page display
   - Scan record listing
   - Date grouping
   - Activity type indicators
   - Delivery photo display
   - Sales visit duration
   - Date range filtering
   - Activity type filtering
   - GPS coordinate display

5. **employees.spec.ts** - Employee Management
   - Employee listing
   - Role badges
   - Device and scan counts
   - Add new employee
   - Form validation
   - Role filtering
   - Search by name
   - View employee details
   - Update employee information
   - Employee statistics

6. **devices.spec.ts** - Device Management
   - Device listing
   - Status badges (PENDING, APPROVED, REVOKED)
   - Employee information display
   - Status filtering
   - Approve pending devices
   - Revoke approved devices
   - Bulk operations
   - Search by employee
   - Audit log display

7. **dashboard.spec.ts** - Dashboard & Analytics
   - Statistics cards
   - Recent activity feed
   - Activity timestamps
   - Employee and customer names
   - Activity type indicators
   - Open sales visits count
   - Navigation to other pages
   - Date range filtering
   - Charts and graphs

## 🚀 Getting Started

### Prerequisites

All dependencies are already installed via npm. The setup includes:

- **Playwright** - Browser automation framework
- **Mockoon CLI** - API mocking server
- **Concurrently** - Run multiple commands simultaneously

### Running Tests

#### 1. Run All E2E Tests

```bash
npm run test:e2e
```

This will:
- Start the Next.js dev server automatically
- Run all tests in headless mode
- Generate an HTML report

#### 2. Run Tests with UI Mode (Recommended for Development)

```bash
npm run test:e2e:ui
```

Features:
- Visual test runner interface
- Watch mode for test development
- Time travel debugging
- Trace viewer

#### 3. Run Tests in Headed Mode (See Browser)

```bash
npm run test:e2e:headed
```

Useful for debugging visual issues.

#### 4. Debug Tests Step-by-Step

```bash
npm run test:e2e:debug
```

Opens Playwright Inspector for step-by-step debugging.

#### 5. View Test Report

```bash
npm run test:report
```

Opens the HTML report from the last test run.

### Running Tests with Mock API

If you want to use Mockoon for API mocking instead of the real database:

```bash
npm run test:with-mock
```

This starts both Mockoon (on port 3001) and runs the tests.

## 🧪 Writing New Tests

### Test Structure

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Login or setup that runs before each test
    await page.goto('/login');
    // ... login logic
  });

  test('should do something specific', async ({ page }) => {
    // Arrange
    await page.goto('/some-page');

    // Act
    await page.getByRole('button', { name: /click me/i }).click();

    // Assert
    await expect(page.getByText(/success/i)).toBeVisible();
  });
});
```

### Best Practices

1. **Use Semantic Selectors**
   - Prefer `getByRole`, `getByLabel`, `getByText`
   - Avoid CSS selectors when possible
   - Use test IDs sparingly

2. **Wait Appropriately**
   - Use `waitForTimeout` sparingly (already in current tests for safety)
   - Prefer auto-waiting with `expect(element).toBeVisible()`
   - Use `page.waitForLoadState()` for navigation

3. **Handle Conditional Logic**
   - Current tests use `if (await element.isVisible())` for robustness
   - This handles cases where features might not exist yet

4. **Be Descriptive**
   - Test names should clearly describe what they test
   - Use arrange-act-assert pattern

## 🎭 Playwright Configuration

The `playwright.config.ts` includes:

- **Test Directory**: `./e2e`
- **Base URL**: `http://localhost:3000`
- **Browser**: Chromium (Desktop Chrome)
- **Screenshots**: On failure only
- **Trace**: On first retry
- **Reporter**: HTML
- **Web Server**: Automatically starts Next.js dev server

### Running Specific Tests

```bash
# Run a single test file
npx playwright test e2e/auth.spec.ts

# Run tests matching a pattern
npx playwright test -g "login"

# Run tests in a specific project
npx playwright test --project=chromium
```

### Running Tests in Different Browsers

Add to `playwright.config.ts`:

```typescript
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'mobile', use: { ...devices['iPhone 13'] } },
],
```

Then:

```bash
npx playwright install firefox webkit
npx playwright test --project=firefox
```

## 🔧 Mockoon API Mocking

### Mockoon Environment

The `mockoon-environment.json` file contains:

- Mock endpoints for all API routes
- Sample data for customers, employees, scans, devices
- CORS configuration
- Port: 3001

### Endpoints Mocked

- `POST /api/auth/signin` - Authentication
- `GET /api/customers` - List customers
- `POST /api/scans` - Create scan
- `GET /api/scans` - List scans
- `GET /api/employees` - List employees
- `GET /api/devices` - List devices

### Starting Mockoon Manually

```bash
npm run mock:api
```

Mockoon will start on `http://localhost:3001` with transaction logging.

### Customizing Mock Data

Edit `mockoon-environment.json`:

```json
{
  "responses": [
    {
      "body": "{\n  \"id\": \"customer-1\",\n  \"name\": \"Your Custom Data\"\n}",
      "statusCode": 200
    }
  ]
}
```

## 📊 Test Results

### HTML Report

After running tests:

```bash
npm run test:report
```

The report includes:
- Test execution timeline
- Screenshots of failures
- Traces for debugging
- Browser console logs

### CI/CD Integration

For GitHub Actions, add `.github/workflows/e2e.yml`:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## 🐛 Debugging Tips

### 1. Visual Debugging

```bash
npm run test:e2e:debug
```

- Step through tests
- Inspect page state
- View browser console

### 2. Headed Mode

```bash
npm run test:e2e:headed
```

- See what the browser is doing
- Useful for timing issues

### 3. Slow Motion

In your test:

```typescript
test('slow test', async ({ page }) => {
  await page.goto('/', { timeout: 30000 });
  await page.pause(); // Pauses execution
});
```

### 4. Console Logs

```typescript
page.on('console', msg => console.log('Browser log:', msg.text()));
```

### 5. Screenshots

```typescript
await page.screenshot({ path: 'debug.png', fullPage: true });
```

## 📝 Common Issues

### Issue: Tests timeout

**Solution**: Increase timeout in `playwright.config.ts`:

```typescript
use: {
  actionTimeout: 10000, // 10 seconds
  navigationTimeout: 30000, // 30 seconds
}
```

### Issue: Element not found

**Solution**: Add better waiting:

```typescript
await page.waitForSelector('[data-testid="my-element"]');
```

### Issue: Flaky tests

**Solution**:
- Avoid `waitForTimeout` when possible
- Use auto-waiting assertions
- Increase retries for CI

### Issue: Database state

**Solution**:
- Use test database
- Reset state in `beforeEach`
- Or use Mockoon for isolation

## 🎯 Next Steps

1. **Add More Tests**
   - Reports page (currently placeholder)
   - Error scenarios
   - Edge cases

2. **Visual Regression Testing**
   - Add screenshot comparison tests
   - Use `expect(page).toHaveScreenshot()`

3. **Performance Testing**
   - Measure page load times
   - Test with slow network

4. **Accessibility Testing**
   - Add `@axe-core/playwright`
   - Test keyboard navigation

5. **Mobile Testing**
   - Add mobile device configurations
   - Test PWA functionality

## 📚 Resources

- [Playwright Documentation](https://playwright.dev)
- [Mockoon Documentation](https://mockoon.com/docs/latest/)
- [Testing Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright Test Generator](https://playwright.dev/docs/codegen)

## 🤝 Contributing

When adding tests:

1. Follow existing patterns
2. Add descriptive test names
3. Handle edge cases gracefully
4. Update this README if needed
5. Ensure tests are independent
6. Don't rely on test execution order
