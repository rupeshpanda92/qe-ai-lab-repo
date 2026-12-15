---
name: playwright-test-generator
description: >-
  Generates a Playwright TypeScript spec file under tests/ and a companion JSON
  fixture under tests/test-data/ from a manual test case row (ID, POD, title,
  preconditions, test data, steps, expected result) sourced from test_cases.xlsx.
  Use only when given a test case row from test_cases.xlsx and asked to generate
  an automated Playwright test for the Breezewood Hotels booking app. Do not use
  for any other kind of test, and never edit server/ or public/.
disable-model-invocation: true
---

# Playwright Test Generator

Converts one test-case row from `test_cases.xlsx` into two files:

| File | Naming pattern |
|---|---|
| `tests/<pod>/<TC-ID>.spec.ts` | e.g. `tests/search/TC-001.spec.ts` |
| `tests/test-data/<TC-ID>.data.json` | e.g. `tests/test-data/TC-001.data.json` |

---

## Inputs required

The caller must supply all seven fields from the spreadsheet row:

| Field | Example |
|---|---|
| Test Case ID | `TC-001` |
| POD | `Search` |
| Title | `Search for Bengaluru hotels returns seeded property` |
| Preconditions | Free text |
| Test Data | Key=Value pairs (comma-separated) |
| Steps | Numbered list |
| Expected Result | One sentence per observable outcome |

If any field is missing, ask for it before generating any file.
If a row is ambiguous (e.g. a Test Data value is unclear or the Expected Result
has multiple plausible interpretations), ask — do not guess at test data or
expected values.

---

## Step 1 — Discover real data-testids

Before writing a single locator, **inspect the live app** to confirm every
`data-testid` you plan to use actually exists.

1. Identify which HTML page(s) the steps touch (from the Steps field).
2. Use the browser MCP or Playwright `browser_snapshot` to load each page.
3. Run a DOM query to list every `[data-testid]` element on the page:

```js
// In browser DevTools console or via CDP Runtime.evaluate
[...document.querySelectorAll('[data-testid]')]
  .map(el => el.dataset.testid)
```

4. Map each step action to a `data-testid` from that list.
   Use an accessible-name or role locator **only** when a step explicitly
   calls for it (e.g. the step says "click the button labelled X").
5. **Hard rule**: if a step has no matching `data-testid` and no explicit
   accessible-name call-out, leave the locator as a placeholder comment:
   `// TODO: no data-testid found for "<action>" — add one to the app`
   **Never** fall back to
   text, label, CSS class, or XPath selectors. **Never edit `server/` or
   `public/` to create a missing `data-testid`** — that violates the
   app-is-read-only guardrail.

---

## Step 2 — Build the JSON fixture

Create `tests/test-data/<TC-ID>.data.json` using this exact shape:

```json
{
  "testCaseId": "<TC-ID>",
  "path": "<relative URL the test navigates to first>",
  "preconditions": "<preconditions field verbatim>",
  "data": {
    // one key per input from the Test Data field
    // use camelCase keys; values are strings
  },
  "expected": {
    // one key per distinct observable in the Expected Result field
    // use camelCase keys that mirror the assertion they back
  }
}
```

Rules:
- All test-input values come from the Test Data field — no hardcoded literals
  anywhere else.
- All expected values come from the Expected Result field — no hardcoded
  literals anywhere else.
- No real guest names, email addresses, passwords, or secrets.
  Use whatever the spreadsheet provides; do not substitute real personal data.

---

## Step 3 — Write the spec file

Create `tests/<pod-lowercase>/<TC-ID>.spec.ts` following the reference
conventions from `reference/sample.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';
import testData from '../test-data/<TC-ID>.data.json';

test('<TC-ID> - <Title>', async ({ page }) => {
  // --- Setup ---
  await page.goto(testData.path);

  // --- Steps ---
  // One await per numbered step; use only data-testid locators confirmed in Step 1
  await page.getByTestId('<testid>').fill(testData.data.<key>);
  // …

  // --- Assertions ---
  // One expect per item in testData.expected; comment maps to Expected Result text
  await expect(page.getByTestId('<result-testid>')).toContainText(testData.expected.<key>);
  // …
});
```

Rules:
- Import path is `../test-data/<TC-ID>.data.json` (one level up from the POD folder).
- Test title = `"<TC-ID> - <Title>"` exactly.
- Comments in the Steps block reference the step number from the spreadsheet
  (e.g. `// Step 3`).
- Each assertion comment quotes the Expected Result sentence it covers.
- No inline data: every string value flows through `testData.*`.
- No invented locators: every `getByTestId(...)` must be in the confirmed list
  from Step 1.

---

## Step 4 — Self-check before returning

Run through this checklist mentally before presenting output:

- [ ] JSON file has no hardcoded test-data values beyond what the spreadsheet supplies
- [ ] Every `getByTestId` argument was confirmed to exist in the live DOM
- [ ] `server/` and `public/` were not modified
- [ ] Ambiguous rows were clarified by asking, not by guessing
- [ ] One assertion per distinct Expected Result clause
- [ ] Spec imports from the companion JSON, not from an inline object
- [ ] No real personal data (names, emails, phone numbers beyond what the fixture already specifies)
- [ ] File paths follow the naming pattern in the table above

If any item fails, fix it before showing output.

---

## Reference files

For a runnable, fully annotated example of the conventions, read:
- [`reference/sample.spec.ts`](../../../reference/sample.spec.ts)
- [`reference/sample.data.json`](../../../reference/sample.data.json)
