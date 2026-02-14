# Claude Code Guidelines for Field Operations Tracker

> **Architecture**: See [ARCHITECTURE.md](./ARCHITECTURE.md) for system design, tech stack, project structure, and deployment guide.

## E2E Testing Standards

### RULE: Update Tests When Updating UI

**CRITICAL: When you modify UI components, you MUST update the corresponding e2e tests.**

If you:
- Add a new button → Add test for that button
- Change a form → Update form tests
- Add a new page → Create new test file
- Remove a feature → Remove/update tests

**No UI changes without test updates!**

### Always Use Test IDs

**CRITICAL: All UI components MUST use `data-testid` attributes for E2E testing.**

❌ **Never do this:**
```tsx
<button>Submit</button>
// Test: page.getByText('Submit') - breaks with i18n
```

✅ **Always do this:**
```tsx
<button data-testid="submit-button">Submit</button>
// Test: page.getByTestId('submit-button') - language-agnostic
```

### Test ID Naming Convention

Use kebab-case and descriptive names:
- `data-testid="login-page"`
- `data-testid="phone-input"`
- `data-testid="customer-list"`
- `data-testid="scan-submit-button"`
- `data-testid="error-message"`

### Where to Add Test IDs

Add `data-testid` to:
- ✅ Form inputs (input, select, textarea)
- ✅ Buttons (submit, cancel, action buttons)
- ✅ Navigation elements (links, nav items)
- ✅ Lists and tables
- ✅ Error messages
- ✅ Loading states
- ✅ Modals/dialogs
- ✅ Page containers

### Example Component with Test IDs

```tsx
export function CustomerForm() {
  return (
    <form data-testid="customer-form">
      <Input
        data-testid="customer-name-input"
        label="Customer Name"
        {...props}
      />
      <Input
        data-testid="customer-address-input"
        label="Address"
        {...props}
      />
      <Button
        data-testid="customer-submit"
        type="submit"
      >
        Save Customer
      </Button>
      {error && (
        <div data-testid="customer-error">
          {error}
        </div>
      )}
    </form>
  );
}
```

### Writing Tests with Test IDs

```typescript
test('should create customer', async ({ page }) => {
  await page.goto('/customers/new');

  await page.getByTestId('customer-name-input').fill('Acme Corp');
  await page.getByTestId('customer-address-input').fill('123 Main St');
  await page.getByTestId('customer-submit').click();

  await expect(page.getByTestId('success-message')).toBeVisible();
});
```

## Code Style

### TypeScript
- Use strict TypeScript
- Prefer interfaces over types for object shapes
- Always type function parameters and return values

### React Components
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks

### Next.js
- Use App Router (not Pages Router)
- Server Components by default, Client Components only when needed
- Use route groups for layouts: `(auth)`, `(dashboard)`, `(mobile)`

## Database

### Prisma
- Always use transactions for related operations
- Use `include` to fetch relations efficiently
- Add database indexes for frequently queried fields

## Authentication

### NextAuth v5
- All protected routes use middleware
- Device whitelisting enforced
- Session stored in JWT

## Security

- Never expose API keys in client code
- Always validate user input
- Use parameterized queries (Prisma handles this)
- Check user permissions before mutations

## Performance

- Use dynamic imports for heavy components
- Optimize images with next/image
- Minimize client-side JavaScript

## Git Workflow

- Write descriptive commit messages
- One feature per commit
- Test before committing

## Questions?

See the main README.md for setup instructions and architecture details.
