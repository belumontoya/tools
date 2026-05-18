# Log Signal Analyzer Skill

## Overview

This skill helps maintain clean, meaningful debug logs by analyzing signal-to-noise ratio before code is finalized. It complements the existing `debug-logger-enforcer` skill:

- **debug-logger-enforcer**: Ensures correct API usage (useDebugLogger, simpleDebugLog)
- **log-signal-analyzer**: Ensures log **content** quality (what to log vs. what to remove)

## When It Activates

The skill automatically suggests itself when you:

- Mention committing code ("ready to commit", "git commit", "create a PR")
- Indicate task completion ("done", "finished", "complete", "finalize")
- Reference documentation updates ("update docs", "phase complete")
- Mention log cleanup ("too many logs", "verbose", "console noise")

## Core Philosophy

**High Signal (KEEP):**

- ✅ Errors and exceptions
- ✅ Warnings and critical state changes
- ✅ Broadcast sync events (cross-tab updates)
- ✅ Data integrity issues

**Low Noise (REMOVE):**

- ❌ "Loading..." messages
- ❌ "Loaded X items" success confirmations
- ❌ "Found X" lookup confirmations
- ❌ Routine cache operations

## Quick Test

Trigger the skill by saying:

- "I'm ready to commit this feature"
- "Task is complete, let me update the docs"
- "There are too many console logs"
- "Create a PR for this work"

## Testing Results

✅ Activates on commit-related prompts
✅ Activates on task completion prompts
✅ Activates on verbose log mentions
✅ Activates on PR creation prompts
❌ Does NOT activate on unrelated work (creating components, etc.)

## Integration

This skill works hand-in-hand with other quality checks:

1. Write code with proper debug APIs (debug-logger-enforcer)
2. Complete feature implementation
3. Run log signal analysis (log-signal-analyzer) ← **This skill**
4. Commit clean, production-ready code

## Manual Activation

If you want to run the analysis manually:

```bash
# Search for potentially noisy logs
rg "debugLogger\.log.*[Ll]oading"
rg "debugLogger\.log.*[Ll]oaded"
rg "debugLogger\.log.*[Ff]ound"
```

Then use the skill to guide the cleanup process.

## Configuration

**Location**: `.claude/skills/skill-rules.json`

**Type**: Domain skill (advisory, not blocking)
**Enforcement**: Suggest
**Priority**: Medium

The skill uses keyword triggers and intent patterns to detect when code is being finalized, making it the perfect time to review log verbosity.
