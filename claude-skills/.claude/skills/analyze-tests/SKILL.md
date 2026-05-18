---
name: analyze-tests
description: Analyzes test coverage by reading the source first to understand what a feature does and how it can break, then evaluates whether the tests cover those failures. For each gap, explains what breaks if it goes untested. For each problem test, explains what false confidence it creates. Ends with specific tests to add. No scores, no jargon — plain language for any developer. Use when reviewing tests before a release, auditing AI-generated tests, asking "would these tests catch a regression?", or deciding what to test next. Invoke with /analyze-tests.
---

# /analyze-tests — Test Coverage Auditor

**The output answers three questions:**
1. What is this feature supposed to do?
2. Which failure modes have no test catching them — and what breaks if they go untested?
3. Which existing tests have problems — and what regression would silently pass?

Plain language throughout. A developer who has never seen this code before should understand the findings.

---

## Step 0: Load App Context

Find CLAUDE.md walking up from the given path. If found, read it for product context.
If not found, infer from directory and file names.

---

## Step 1: Read the Source Being Tested

Read the source file(s) the tests are meant to cover. Extract:

1. **What does this feature do?** One plain sentence. What is it for?
2. **How can it break?** 3–5 concrete failure modes. Not "logic error" — concrete: "clicking a disabled button still fires the handler," "searching for something that exists returns empty results," "malformed input crashes the build."
3. **What explicit edge cases does the code handle?** Every `try/catch`, every conditional branch, every guard clause is a test target. If it's in the code, it was written for a reason. If it has no test, that reason can disappear without anyone noticing.

---

## Step 2: Read the Tests and Evaluate Each One

For each test, ask two questions:

**A. What does this test actually catch?**
Map it to a failure mode from Step 1. A test that doesn't map to a real failure mode is either testing an implementation detail or filling space.

**B. Does the assertion prove it?**

Three red flags:

- **Circular**: mock returns X, test asserts X. The test proves the mock is configured, not that the code works. Mentally remove the mock — does the assertion still make sense? If not, it's circular.

- **Weak**: the assertion is `toBeTruthy()`, `toBeDefined()`, `not.toThrow()`, or type-only. These pass for any non-crashing output, including wrong output. They prove the code ran. They don't prove it worked.

- **Structural**: the test asserts on internal mechanics — exact class ordering, mock call argument sequences, internal state. These break when you refactor without changing behavior, training developers to ignore failing tests. That's when real bugs start shipping.

For each red flag: **what is the false confidence it creates?** What regression would pass this test and still ship?

---

## Step 3: Map Coverage to Failure Modes

For each failure mode from Step 1, determine coverage and — critically — the consequence:

- **Covered** — at least one test would fail if this breaks. Note which test.
- **Partially covered** — a test exists but the assertion is weak or only covers the happy path. Note the gap.
- **Not covered** — name the failure mode, then: *what happens to the user or system if this breaks and CI stays green?*

The consequence is not optional. "Not covered" without explaining why it matters is noise.

---

## Step 4: Infrastructure Check (for directories)

When analyzing a directory, check which test files use real infrastructure (real database, real API, real browser) vs which mock all external dependencies. Flag:
- Test suites where every test mocks all dependencies — these pass locally and fail against the real system
- Integration tests with hardcoded expected values (specific counts, specific keys) — these fail on data changes, not code changes

---

## Step 5: Write Report to File

Write the full report to `.claude/test-analyses/<timestamp>-analyze-<filename>.md` from the project root.
If the directory doesn't exist, create it. If no project root is found, write to `/tmp/test-analysis-<timestamp>.md`.

**Report format:**

```markdown
# Test Analysis: <filename>
Date: <date>

## What this feature does
<one plain-language sentence — what it is for, not how it works>

## Failure modes and coverage

### Covered
- **<failure mode>** — <which test catches it>

### Not fully covered
- **<failure mode>** — <what test exists but is weak, and what it misses>

### Not covered
- **<failure mode>**
  If this breaks: <what the user or system experiences>
  CI shows: green

## Tests with problems

### "<test name>"
What it is supposed to catch: <the failure mode this test is trying to cover>
The problem: <why the assertion doesn't prove it>
False confidence: if <specific regression> happens, this test still passes and <consequence>
Fix: <specific change>

## What to add

1. **<failure mode to cover>**
   Why: <one sentence on what breaks if you skip this>
   Test: <name>, input: <value>, assert: <expected output or behavior>
```

**Tone:** Assume the reader knows how to write tests but has never seen this code. They should understand both the problem and the impact without having to look at the source.

---

## Step 6: TL;DR to Chat

After writing the file, output only:

```
📊 Analysis written to: <path>

**<feature>:** <one sentence — what it does>

**Not covered (and why it matters):**
- <failure mode>: if this breaks, <consequence>
- <failure mode>: if this breaks, <consequence>

**Tests with problems:** <N> — <one-line summary of the false confidence they create>

**Highest priority to add:** <the one test that covers the worst uncovered failure>
```

Do NOT paste the full report. The file is the report.

---

## Customization

This skill is framework-agnostic. To adapt it for your project:

- **Test framework**: The skill uses `toBeTruthy()`, `toHaveBeenCalled()` etc. as examples — these apply equally to Vitest, Jest, Mocha, Pytest, RSpec, or any other framework. The concepts (circular assertions, weak assertions, structural coupling) are universal.
- **Output location**: Change the `.claude/test-analyses/` path to wherever your team stores analysis artifacts.
- **Failure mode vocabulary**: The "how can it break?" step uses your domain knowledge — the skill adapts to any codebase.

## Examples

### Example 1: Finding a gap in a search tool

```
/analyze-tests packages/query-core/tests/tools/docs.test.ts
```

Skill reads the source, identifies that the function accepts a corpus parameter, checks if any test exercises the case where the corpus is empty or not loaded. If no test exists: "If this breaks, the search returns 0 results for any query. CI shows: green."

### Example 2: Auditing a UI component

```
/analyze-tests packages/ui/components/button/button.test.js
```

Skill reads the button source, identifies that loading state does not set `disabled` on the native element. Flags: no test verifies whether clicking a loading button fires the handler. Flags: 8 tests use exact class-order assertions that break on any new default class.

### Example 3: Reviewing a utility function

```
/analyze-tests src/utils/strip-markdown.test.js
```

Skill reads the source, identifies a `try/catch` fallback and 10 regex patterns. Checks which patterns have no test. Flags the `try/catch` case: "Removing this makes one bad doc file crash the entire build. CI shows: green."
