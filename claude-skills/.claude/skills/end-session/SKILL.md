---
name: end-session
description: Close out a work session — find or create the plan file, enforce naming and standard structure, write a structured session log entry, update next steps, and archive old sessions. Works in any directory (git or non-git).
---

You are closing a work session. Follow these steps carefully.

## Step 0 — Load project context

Check for `CLAUDE.md` at the working directory root:
- **If it exists** — read it. This is your project context (stack, commands, architecture, key files).
- **If no CLAUDE.md** — check for `PROJECT-CONTEXT.md`. If it exists and is less than 7 days old, read it. If missing or stale, run the `context-discovery` skill first.

## Step 1 — Detect context

Determine what kind of directory you're in:

**Git repo:**
- `!git rev-parse --show-toplevel 2>/dev/null` — repo root
- `!git branch --show-current 2>/dev/null` — current branch
- `!git status --short` — uncommitted changes
- `!git log --oneline -20` — recent commits

If all git commands succeed, you're in **git mode**. The context name is the branch name (slashes replaced with dashes).

**Non-git folder:**
If `git rev-parse` fails, you're in **folder mode**. The context name is the current directory name (e.g., if cwd is `~/Desktop/global-tools`, context name is `global-tools`).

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

### 2b — Find the plan file in the resolved directory

Look for an exact match first:

**Git mode:** `<plans-dir>/<branch-name>.md` (slashes replaced with dashes)
**Folder mode:** `<plans-dir>/<context-name>.md`

If no exact match, scan the directory for `.md` files:
- **One file found** — use it, but confirm with the user at the end
- **Multiple files found** — read the first 5 lines of each and present them to the user: "I found multiple plans. Which one are you working on?" Then wait for the user to pick.
- **No files found** — no existing plan. One will be created in Step 7.

### 2c — Legacy fallback

If no plan was found in the resolved directory, also check for old-format `PLAN-*.md` files at the repo/working directory root:
- `!find . -maxdepth 1 -name "PLAN-*.md" -not -path "*/.git/*" 2>/dev/null`

If found, use it but note to the user: "I found a plan at the repo root (`<filename>`). Future sessions will save to `<plans-dir>/` instead."

### 2d — Read the plan

If you found a plan file, **read its full contents and store every line in memory before making any changes**.

## Step 3 — Enforce location and name

**Location:** The plan file lives in the resolved plans directory from Step 2a. Create the directory if it doesn't exist.

**Name:** `<context-name>.md` (no `PLAN-` prefix)

Examples:
- Git branch `feat/my-feature` → `<plans-dir>/feat-my-feature.md`
- Git branch `main` → `<plans-dir>/main.md`
- Folder `global-tools` → `~/.claude/plans/global-tools.md`

If a legacy `PLAN-*.md` file was found at the repo root, migrate it: copy content to the new location and name, then delete the old file. Tell the user what you moved.

## Step 4 — Enforce structure

The file must follow this template. Pour existing content into it section by section:

```
# Plan: <context name>

## Overview
<What this work is about. Problem statement, goals, context. Can be as long as needed.>

## Success Criteria
- [ ] Measurable outcome 1
- [ ] Measurable outcome 2

## Constraints
- What must not break
- Scope limitations or technical boundaries
- Business requirements that limit options

## Next Steps
1. **Action verb + target**
   - What: one sentence describing the outcome
   - Why: rationale if not obvious
   - Considerations: edge cases, risks, or dependencies

2. **Action verb + target**
   - What: one sentence describing the outcome

## Session Log

### Session — YYYY-MM-DD
**Completed:**
- Item completed

**Modified:**
- What changed from the original plan (and why)

**Deviations:**
- Anything unplanned that came up

**Blockers:**
- Issues encountered (even if resolved)

### Archived Sessions
- **YYYY-MM-DD**: One-line summary of what was done

## Open Questions
- [ ] Unresolved question
- [ ] Decision needed

## Notes
<Decisions, context, references, code examples, anything else worth keeping.>
```

### Template rules

**Next Steps format:**
- Sequential integers only (1, 2, 3). Never decimal numbering (1.1, 1.2)
- Start each step with an action verb (Add, Update, Create, Refactor, Fix, Test, etc.)
- The "What" line is always required. "Why" and "Considerations" are optional, include when not obvious
- Number sequentially. If you group steps into phases, number across phases (don't restart at 1)

**Session Log rules:**
- Newest session on top, oldest on bottom
- Keep the 5 most recent sessions as full entries
- When a 6th session is added, collapse the oldest full entry into a one-liner under "Archived Sessions"
- Each archived entry is: `- **YYYY-MM-DD**: One-line summary`
- Sub-sections (Completed, Modified, Deviations, Blockers) can be omitted when empty. At minimum, include Completed.

**Content preservation rules:**
- Move content verbatim. Do not paraphrase, summarize, or shorten existing content
- If content doesn't clearly belong in a specific section, put it in Notes
- Tables, code blocks, bullet lists, and all formatting must be preserved exactly
- Do not merge or collapse bullet points
- Sections from the original that don't have a matching heading go into Notes

## Step 5 — Verify nothing was lost

Go through every line of the original content stored in Step 2. Confirm each line appears somewhere in the new file. If any line is missing, add it to Notes.

The final file must contain every piece of information from the original. Word count and line count should be equal to or greater than the original, never less.

## Step 6 — Update based on this session

### 6a — Gather session activity

**Git mode:**
- Review commits made during this session (compare what you know from the conversation with `git log`)
- Check `git status --short` for uncommitted work
- Check `git diff --cached --stat` for staged changes

**Folder mode:**
- Review what was discussed, decided, and changed during this conversation -- the conversation IS the commit history
- `!find . -maxdepth 3 -type f -newer "<plan-file-path>" -not -path "*/.git/*" -not -path "*/node_modules/*" 2>/dev/null` -- files modified since the plan was last saved
- `!find . -maxdepth 3 -type f -newer "<plan-file-path>" \( -name "*.md" -o -name "*.ts" -o -name "*.js" -o -name "*.json" \) | head -30` -- specifically check for new or changed content files
- Cross-reference modified files against what was discussed to build the session log entry

### 6b — Write session log entry

Add a new entry at the top of the Session Log (above any existing entries):

```
### Session — <today's date YYYY-MM-DD>
**Completed:**
- What was accomplished (be specific: file names, feature names, decisions made)

**Modified:**
- What changed from what was originally planned (and why)

**Deviations:**
- Work done that wasn't in the plan

**Blockers:**
- Issues encountered (note if resolved or still open)
```

Omit sub-sections that have nothing to report. At minimum include Completed.

### 6c — Archive if needed

Count full session entries (not archived one-liners). If there are now more than 5, collapse the oldest full entry into a one-liner under Archived Sessions.

### 6d — Update remaining sections

- **Next Steps**: Rewrite to reflect what's actually left. Remove completed items. Add new items discovered during the session. Use the structured format (action verb, What, Why, Considerations).
- **Success Criteria**: Check off any criteria that were met. Add new ones if scope changed.
- **Open Questions**: Add new questions. Check off resolved ones. Move answers to Notes.
- **Constraints**: Update if new constraints were discovered.

## Step 7 — Handle first-time plans

If no plan file existed (new project, first session), create one from scratch:

1. Use the template from Step 4
2. Fill Overview based on what this session was about
3. Write Success Criteria based on what the user is trying to accomplish (ask if unclear)
4. Write the session log entry for this session
5. Write Next Steps based on what's left to do
6. Leave Constraints, Open Questions, and Notes empty or populated based on what came up

Don't ask the user to fill in every section. Use your judgment from the conversation to populate what you can.

## Step 8 — Save and confirm

Write the file at the correct location with the correct name. Then tell the user:

**Plan saved:** `<file path>`

**This session:**
- Bullet summary of what was accomplished

**Next up:**
- The top 2-3 next steps

**Open questions** (if any):
- List unresolved questions

**Git mode:** If there are uncommitted changes, mention them: "Note: you have uncommitted changes in X files."

**Folder mode:** If there are files modified after the plan was saved (work that happened but isn't captured), mention them: "Note: these files were modified during this session but aren't in the session log -- want me to add them?"
