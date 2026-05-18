---
name: start-session
description: Start a work session — find the plan file, cross-reference with git history and GitHub (when available), load context from the working directory, and brief the user on where things stand. Works in any directory (git or non-git).
---

You are starting a work session. Follow these steps carefully.

## Step 0 — Load project context

Check for `CLAUDE.md` at the working directory root:
- **If it exists** — read it. This is your project context (stack, commands, architecture, key files).
- **If no CLAUDE.md** — check for `PROJECT-CONTEXT.md`. If it exists and is less than 7 days old, read it. If missing or stale, run the `context-discovery` skill first.

## Step 1 — Detect context

Determine what kind of directory you're in:

**Git repo:**
- `!git rev-parse --show-toplevel 2>/dev/null` — repo root
- `!git branch --show-current 2>/dev/null` — current branch

If both succeed, you're in **git mode**. The context name is the branch name (slashes replaced with dashes).

**Non-git folder:**
If `git rev-parse` fails, you're in **folder mode**. The context name is the current directory name.

## Step 2 — Find the plan file

### 2a — Resolve the plans directory

Check for a custom `plansDirectory` setting:

**Git mode:**
1. Check `.claude/settings.json` at the repo root for `plansDirectory` (project-level)
2. Check `~/.claude/settings.json` for `plansDirectory` (user-level)
3. Default to `.claude/plans/`

**Folder mode:**
1. Check `~/.claude/settings.json` for `plansDirectory` (user-level)
2. Default to `~/.claude/plans/`

If the resolved directory doesn't exist yet, skip to Step 2c (legacy fallback) before concluding there is no plan.

### 2b — Find the plan file in the resolved directory

Look for an exact match first:

**Git mode:** `<plans-dir>/<branch-name>.md` (slashes replaced with dashes)
**Folder mode:** `<plans-dir>/<context-name>.md`

If no exact match, scan the directory for `.md` files:
- **One file found** — use it, but confirm with the user at the end
- **Multiple files found** — read the first 5 lines of each and present them to the user: "I found multiple plans. Which one are you working on?" Then wait for the user to pick.
- **No files found** — tell the user: "No plan file found. Want me to create one, or point me to one?"

### 2c — Legacy fallback

If no plan was found in the resolved directory, also check for old-format `PLAN-*.md` files at the repo/working directory root:
- `!find . -maxdepth 1 -name "PLAN-*.md" -not -path "*/.git/*" 2>/dev/null`

If found, use it but note to the user: "I found a plan at the repo root (`<filename>`). Future sessions will use `<plans-dir>/` instead."

## Step 3 — Read the plan

Read the full plan file. Extract and understand each section:

| Section | What to look for |
|---------|-----------------|
| **Overview** | What this work is about, the big picture |
| **Success Criteria** | What "done" looks like. Note which are checked off vs still open |
| **Constraints** | What must not break, scope limits |
| **Next Steps** | The work queue. This is the primary focus for the briefing |
| **Session Log** | The most recent session entry tells you exactly where things left off |
| **Open Questions** | Unresolved decisions or unknowns that may affect today's work |
| **Notes** | Context, references, decisions. Scan for anything relevant to the next steps |

If the plan doesn't follow this structure (older format, freeform), still extract what you can. Don't refuse to work with a plan just because it's not in the expected template.

## Step 4 — Cross-reference with reality

### Git mode (full cross-reference)

**4a — Commit history:**
- `!git log --oneline --no-merges $(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD origin/staging 2>/dev/null || git merge-base HEAD origin/master 2>/dev/null)..HEAD 2>/dev/null`

Compare commits against the plan:
- Work done but not reflected in the Session Log
- Items in Next Steps that commit messages suggest are already complete
- `!git status --short` for uncommitted work in progress

**4b — GitHub PR status:**
- `!gh pr view --json title,state,body,reviews,statusCheckRollup,comments,labels,milestone 2>/dev/null`

If a PR exists, extract: state (open/draft/merged), review status, CI status, recent comments or feedback.

**4c — Remote activity:**
- `!git fetch origin 2>/dev/null && git log HEAD..origin/$(git branch --show-current) --oneline 2>/dev/null` — commits on remote not yet pulled
- `!git log HEAD..origin/main --oneline -10 2>/dev/null` — how far behind main

**4d — Success Criteria check:**
Review each unchecked success criterion. Based on the commit history and current state, assess whether any can now be checked off or are close to completion.

### Folder mode (file-system cross-reference)

**4a — File system activity:**
- `!find . -maxdepth 3 -type f -name "*.md" -o -name "*.ts" -o -name "*.js" -o -name "*.vue" -o -name "*.py" -o -name "*.json" | head -50` — inventory of what exists
- `!find . -maxdepth 3 -type f -newer "<plan-file-path>" -not -path "*/.git/*" -not -path "*/node_modules/*" 2>/dev/null` — files modified since the plan was last saved

Compare file system state against the plan:
- Files that exist now but aren't mentioned in the Session Log (new work since last session)
- Files referenced in Next Steps — do they exist yet? Have they been modified?
- Files deleted or renamed since the last session

**4b — Conversation context:**
Review what you know from this conversation so far. The user may have already told you what happened, what changed, or what they want to do. Treat this as equivalent to commit history — it's the record of work.

**4c — Plan consistency check:**
- Read the most recent Session Log entry. Does it match the state of the directory?
- Are there items in Next Steps that look completed based on files that now exist?
- Are there Success Criteria that can be checked off based on current state?

**4d — Success Criteria check:**
Review each unchecked success criterion. Based on the file system state, conversation context, and plan history, assess whether any can now be checked off or are close to completion.

## Step 5 — Load context for next steps

For each item in Next Steps, extract the key concept (component, feature, system, file) and search the working directory for relevant files:

- Search docs folders for explanations
- Search for existing code files related to the task
- Search for config files, types, or interfaces that define relevant structures
- Read the most relevant files. Depth over breadth, quality over quantity.

In folder mode, this is the primary way to build context (since there's no git history to lean on).

## Step 6 — Brief the user

### Status check

**Git mode:**
```
Branch: <branch name>
PR: open/draft/none (review status, CI status)
Main drift: X commits behind (if significant)
Uncommitted changes: yes/no (list files if yes)
```

**Folder mode:**
```
Working directory: <path>
Plan file: <filename>
Files changed since last session: X files (list notable ones)
New files since last session: X files
```

### Success criteria progress

List each criterion with its status:
- [x] Criteria already met
- [ ] Criteria still open (note how close if you can tell)

Skip this section if the plan has no success criteria.

### Plan vs reality

- If the plan is up to date with the current state, say so briefly
- If there's drift, list: work done but not in the Session Log, items in Next Steps that are already complete
- **Git mode**: If PR feedback exists that affects the plan, highlight it
- **Folder mode**: If files exist that weren't in the plan, or Next Steps items appear done based on file system state, call them out

### Last session summary

Pull from the most recent Session Log entry:
- What was completed
- Any blockers or deviations noted
- When it happened (the date)

If there's no Session Log (older plan format), summarize from whatever Progress section exists.

### What's next

List the Next Steps, ordered as they appear in the plan. If steps have the structured format (What/Why/Considerations), include the "What" line for each.

### Open questions

Surface any unresolved questions from the Open Questions section. These might need decisions before work can proceed.

### Relevant files loaded

Brief list of what you found and read in Step 5, and why each matters for the upcoming work.

---

**If the plan was found via fallback:** "I found **[filename]** as your plan file — is that correct?"

**Close with:** "Ready to go. Where do you want to start?"
