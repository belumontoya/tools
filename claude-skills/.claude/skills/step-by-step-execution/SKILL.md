---
name: step-by-step-execution
description: Plan next steps, execute items one-at-a-time, validate with the user, verify code works fully before committing it into the code base, moving files, provide potential options with pros/cons analysis.
---

# Step-by-Step Execution Skill

Structured approach for complex tasks through deliberate planning, incremental changes, and continuous validation.

## Quick Reference

| Intent                | Command                        |
| --------------------- | ------------------------------ |
| Next step only        | "Go ahead" / "Proceed"         |
| All steps at once     | "Proceed with all"             |
| Stop at specific step | "Complete until step N"        |
| Skip a step           | "Skip step N"                  |
| Change the plan       | "I'd rather..." / "What if..." |
| Get explanation       | "Explain step N" / "Why?"      |
| Stop everything       | "Stop" / "Hold up"             |

---

## When to Activate

**Use this skill when:**

- Task affects 3+ files
- Multiple interdependent steps required
- Risk of breaking existing functionality
- User requests methodical approach ("carefully", "step by step")
- Complex refactoring or architecture changes

**Skip for:**

- Single-file edits with obvious fix
- Read-only exploration or research
- Simple bug fixes (typo, missing import)
- Tasks completable in 1-2 steps

**Explicit triggers:** "walk me through", "be methodical", "step by step", "plan this out"

---

## Step 0: Load Project Context

Before planning, load the project context so you know the stack, commands, and available tools.

Check for `CLAUDE.md` at the working directory root:
- **If it exists** -- read it. This is your project context. Move to Phase 1.
- **If no CLAUDE.md** -- check for `PROJECT-CONTEXT.md`. If it exists and is less than 7 days old, read it. If missing or stale, run the `context-discovery` skill first.

From the context you need at minimum:
- **Test command** -- what to run after each step to verify
- **Lint command** -- what to run to catch type/style errors
- **Architecture layers** -- so you plan steps that respect the project structure
- **Available skills** -- so you can reference the right ones during execution

---

## Core Workflow

### Phase 1: Plan

Before any changes, create and present a plan:

1. **Analyze** - Break down what needs to be done
2. **Identify dependencies** - What must happen first
3. **Define testable steps** - Each independently verifiable
4. **Present for approval** - Show full plan before starting
5. **Track with TodoWrite** - Create todos for each step

**Plan Template:**

```markdown
## Execution Plan

**Goal:** [Clear statement]

**Files affected:**

- [file1] - [what changes]
- [file2] - [what changes]

**Steps:**

1. [Step name]
   - Action: [What will be done]
   - Test: [How to verify]
   - Dependencies: [Prerequisites]

2. [Step name]
   - Action: [What will be done]
   - Test: [How to verify]
   - Dependencies: [Prerequisites]

**Complexity:** [Simple/Moderate/Complex]
**Risk factors:** [Concerns]
**Rollback:** [How to undo if needed]
```

### Phase 2: Propose

Before each step, present with pros/cons:

```markdown
## Step N: [Name]

**Changes:**

- [Specific change 1]
- [Specific change 2]

**Pros:** [Benefits]
**Cons:** [Risks/limitations]
**Test:** [Validation approach]

Ready to proceed?
```

**Wait for approval before executing.**

### Phase 3: Execute

After approval, execute ONLY the current step:

1. Make proposed changes
2. Update TodoWrite status to `in_progress`
3. Note any deviations from plan
4. Do NOT auto-proceed to next step

### Phase 4: Verify

Immediately test the change using the commands discovered in Step 0:

```markdown
## Step N Results

**Test:** [What was tested]
**Result:** Pass/Fail/Partial
**Evidence:** [Output or behavior observed]
**Issues:** [Problems found]
**Status:** Ready to proceed / Needs fixing
```

Mark todo as `completed`, then return to Phase 2 for next step.

---

## Project Integration

After discovery, use whatever tools the current project provides:

**Testing:** Run the project's test command after each step that changes behavior. If no test command exists, verify manually (check that the code compiles, renders, or runs correctly).

**Linting/Type checking:** Run the project's lint command after each step that changes code. Catch type errors and style issues before moving on.

**Related skills:** If the project has skills for code quality, testing patterns, data layer enforcement, or similar, apply them at the appropriate steps. Discovery in Step 0 tells you what's available.

---

## User Control

### Execution Speed

- **Single step:** "Go ahead" / "Proceed" / "Yes"
- **All remaining:** "Proceed with all" / "Complete all"
- **Up to point:** "Complete until step N" / "Proceed through testing"

### Plan Modifications

- **Skip:** "Skip step N"
- **Reorder:** "Swap steps 2 and 3"
- **Add:** "Add a step for X"
- **Alternative:** "What if we [approach]?"

### Conditional

- **With restriction:** "Proceed but don't modify [file]"
- **Cautious:** "Proceed cautiously" (extra validation)

---

## Handling Issues

### Test Failure

1. **Stop** - Do not continue
2. **Analyze** - Determine root cause
3. **Propose fix** - Present options with pros/cons
4. **Wait** - Let user decide approach
5. **Test fix** - Verify before continuing

### Plan Changes Mid-Execution

If you discover the plan needs revision:

1. Explain what you found
2. Propose updated plan
3. Show diff from original
4. Get approval before continuing

### Conversation Compaction

When resuming after context truncation:

- State: "Continuing step-by-step execution workflow"
- Show current progress: `[X/Y steps complete]`
- Resume from last known position

---

## Progress Tracking

Maintain and display:

```text
**Progress:** [X/Y steps complete]
**Current:** Step N - [Name]
**Next:** Step N+1 - [Name]
**Status:** [Waiting for approval / In progress / Blocked]
```

---

## Key Principles

1. **Plan first** - Never jump into implementation
2. **One step at a time** - Unless user requests batch execution
3. **Always test** - Every step needs verification using the project's own commands
4. **Propose before executing** - Show pros/cons for course correction
5. **Fail safely** - Stop and get direction on errors
6. **Track with todos** - Use TodoWrite for visibility

---

## Troubleshooting

| Problem                         | Solution                                       |
| ------------------------------- | ---------------------------------------------- |
| Claude skips planning           | Say "Let's be methodical" or "Plan this first" |
| Plan forgotten after compaction | Say "Continue step-by-step approach"           |
| Too slow                        | Say "Proceed with all" for batch execution     |
| Bad approach proposed           | Say "I'd rather [alternative]" during planning |
