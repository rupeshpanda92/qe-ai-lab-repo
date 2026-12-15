---
name: jira-duplicate-detector
description: >-
  Use when a Playwright test has failed and before any Jira Bug is drafted or
  filed, to check whether an existing issue already covers the failure. Inputs
  are the failed test case's ID, POD, title, and failure evidence (HTTP status,
  error text, the step that failed). Returns one of three verdicts: confirmed
  duplicate, possible duplicates for manual review, or no duplicate found.
  Never use to create, comment on, or close issues — it only returns a verdict.
---

# Jira Duplicate Detector

## Inputs

| Field | Example |
|---|---|
| Test case ID | `TC-002` |
| POD | `Booking` |
| Title | `Confirm booking for seeded Bengaluru property room` |
| HTTP status | `500` |
| Error text | `We could not complete your reservation` |
| Step that failed | `POST /api/book` |

If any input is missing, ask before running the search.

---

## Search rule (hard constraint)

**One JQL query. No exceptions.**

- `maxResults` **must** be set to a value between 10 and 15 on every call — never omit it (omitting it is equivalent to fetching the full list) and never raise it above 15.
- Never fetch the full project issue list.

### JQL template

```
project = <JIRA_PROJECT_KEY>
  AND issuetype = Bug
  AND (status NOT IN ("Closed", "Won't Fix") OR updatedDate >= -<WINDOW>d)
  AND (labels = "<POD-lowercase>" OR component = "<POD>")
  AND text ~ "<keyword1> <keyword2> ..."
ORDER BY updated DESC
```

**Configurable window** — default `90` days. Use a shorter window (e.g. `30`) for
high-churn projects, longer (e.g. `180`) when asked. Never hard-delete the window
clause; old closed issues that fall outside it are intentionally invisible.

### Keyword extraction

Extract **3–5 significant keywords** from the title, POD, and failure evidence:

1. Take nouns and domain terms from the title (e.g. `booking`, `confirmation`, `reservation`).
2. Add the HTTP status code if present (e.g. `500`).
3. Add one specific error phrase — 2–4 words, not the full message
   (e.g. `could not complete` not the entire sentence).
4. **Never** pass the raw error string as the `text ~` value.
5. Drop generic words (`error`, `fail`, `test`, `the`, `for`).

---

## Verdict criteria

### ✅ Confirmed duplicate
Both conditions are true:
- The label or component matches the test case's POD **and**
- At least one failure-evidence keyword (the HTTP status code **or** a specific
  error phrase) appears in the matched issue's summary or description.

Report the single best-matching issue key.

### 🔍 Possible duplicates
Only one condition is true:
- Label/component matches but no failure-evidence keyword matches, **or**
- A keyword matches but the label/component does not.

List all candidates (issue key + summary) for manual review.
Never auto-upgrade a possible duplicate to confirmed on a label match alone.

### ❌ No duplicate found
Neither condition is satisfied, or the query returns zero results.

---

## Required report (always include all three)

1. **Exact JQL executed** — copy-paste the literal query string sent to Jira.
2. **Result count** — how many issues the query returned.
3. **Verdict reasoning** — which condition(s) matched or did not match, and why.

---

## Never

- Create, comment on, or close a Jira issue.
- Run more than one JQL query per invocation.
- Omit `maxResults` or raise it above 15.
- Infer a confirmed duplicate from a summary match alone without evidence keywords.
