# Testing standards

Scope: automated tests in `api/` (`node:test`) and `web/` (Vitest). Rule IDs (`TEST-<n>`) are cited in plans, critiques, and reviews.

## TEST-1. Non-interactive single-run test commands

Both `npm --prefix api test` (`node --test`) and `npm --prefix web test` (`vitest run`) must execute all tests without watch mode, require no manual interaction, and exit with code `0` on pass or non-zero on failure.

```json
{
  "scripts": {
    "test": "node --test"
  }
}
```

Source: `AGENTS.md`

## TEST-2. Essential coverage per requirement

Follow the increment budget: write at least one test for the success path of every requirement and one test for each error case that protects security or data integrity (such as `400` validation failure, `401` unauthenticated access, `403` wrong owner, `404` missing record, `409` delete conflict).

```javascript
test('POST /api/accommodations returns 401 without Authorization header', async () => {
  const res = await fetch(`${baseUrl}/api/accommodations`, { method: 'POST' });
  assert.equal(res.status, 401);
});
```

Source: `AGENTS.md` (Increment budget)

## TEST-3. Isolate unit tests from live Firestore and external networks

Automated tests must never require live Firestore credentials or internet access. Inject fake/in-memory repositories and mock token verifiers into Express services/routes and mock `fetch` or `apiClient` in Vitest tests so the full test suite runs fast and deterministically anywhere.

```javascript
const app = createApp({
  accommodationService: createFakeAccommodationService(),
  verifyToken: async () => ({ uid: 'user-1', email: 'test@example.com' }),
});
```

Source: Testability & CI reliability best practices

## TEST-4. Clear test naming and Arrange-Act-Assert structure

Name each test after the behavior and expected outcome (`<unit/endpoint> <condition> <expected result>`), keep setup explicit inside each test, and avoid shared mutable state between test cases.

```javascript
test('validateAccommodation rejects vouchers.accepted when status is expired', () => {
  // Arrange, Act, Assert
});
```

Source: Clean testing practices

## TEST-5. Test Vue components and Pinia stores on user-visible behavior

In `web/`, test Pinia stores for state transitions and error handling, and test key components (such as eligibility badges and validation forms) on rendered Romanian text and emitted events rather than internal implementation details.

```javascript
expect(wrapper.text()).toContain('Eligibilă pentru vouchere de vacanță');
```

Source: Vue Test Utils & Vitest best practices
