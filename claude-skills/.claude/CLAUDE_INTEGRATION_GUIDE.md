# Claude Integration Guide

**FOR CLAUDE CODE:** When a user asks you to integrate components from this repository into their project, follow these instructions carefully.

---

## Overview

This repository is a **Vue 3 + TypeScript frontend reference implementation** with Claude Code infrastructure. Users will ask you to help integrate specific pieces into their projects. Your role is to:

1. **Ask clarifying questions** about their project structure
2. **Copy the appropriate files**
3. **Customize configurations** for their setup
4. **Verify the integration** works correctly

**Key Principle:** ALWAYS ask before assuming project structure. What works for one project won't work for another.

---

## Tech Stack

This repository uses:

- **Vue 3** (Composition API with `<script setup lang="ts">`)
- **TypeScript** (100% coverage, zero `any` types)
- **Dialtone Design System** (`@dialpad/dialtone/vue3`)
- **Pinia** (state management)
- **Vite** (build tool)
- **IndexedDB** (via Dexie.js)

---

## Available Components

### Skills (5 total)

**Framework-Agnostic:**

- ✅ **skill-developer** - Meta-skill for creating new skills (START HERE!)
- ✅ **debug-logger-enforcer** - Consistent debug logging patterns
- ✅ **project-planning** - Strategic feature planning
- ✅ **step-by-step-execution** - Methodical implementation workflows

**Framework-Specific:**

- ⚠️ **frontend-dev-guidelines** - Vue 3 + Dialtone + TypeScript patterns

### Agents (10 total)

All agents are **standalone** and work immediately after copying:

- `auto-error-resolver` - Fix TypeScript/Vue compilation errors
- `code-analyzer` - Deep code analysis and pattern detection
- `code-refactor-master` - Refactor for better organization
- `data-agent` - IndexedDB and data layer operations
- `documentation-architect` - Create/update documentation
- `frontend-error-fixer` - Fix frontend build/runtime errors
- `meta-agent` - High-level project orchestration
- `plan-reviewer` - Review plans before implementation
- `refactor-planner` - Create comprehensive refactoring plans
- `web-research-specialist` - Research technical issues online

### Commands (13 total)

All commands are **standalone** slash commands:

- `/bug-hunt` - Systematically hunt for bugs
- `/component-create` - Scaffold new Vue components
- `/data-trace` - Trace data flow through application
- `/deps-audit` - Audit dependencies for updates/issues
- `/dev-docs` - Create comprehensive strategic plans
- `/dev-docs-update` - Update dev docs before compaction
- `/feature-start` - Begin implementing new features
- `/fix-quick` - Apply quick fixes (format/lint/imports)
- `/migrate-component` - Migrate to latest Vue 3 patterns
- `/perf-check` - Analyze performance issues
- `/pr-prep` - Prepare changes for pull request
- `/test-create` - Generate comprehensive tests

### Hooks (2 total)

Both hooks are **fully generic** and work without customization:

- `skill-activation-prompt` - Auto-suggests skills based on user prompts
- `post-tool-use-tracker` - Tracks file changes for context management

---

## Integration Patterns

### Pattern 1: Creating a New Skill (Use skill-developer)

**User says:** "Help me create a skill for [purpose]"

**DO THIS:**

1. **Recommend skill-developer first:**

   ```
   I recommend using the skill-developer skill to create this. It's a comprehensive
   meta-skill that teaches skill creation patterns and best practices.

   Would you like me to:
   1. Use skill-developer to guide creating your new skill
   2. Copy skill-developer to your project so you can reference it
   ```

2. **If they want to copy skill-developer:**

   ```bash
   cp -r /path/to/beacon/.claude/skills/skill-developer \
         $CLAUDE_PROJECT_DIR/.claude/skills/
   ```

3. **skill-developer includes extensive docs:**
   - `SKILL.md` - Main skill guide
   - `PATTERNS_LIBRARY.md` - Common patterns
   - `TRIGGER_TYPES.md` - Activation mechanisms
   - `SKILL_RULES_REFERENCE.md` - Configuration reference
   - `HOOK_MECHANISMS.md` - Hook integration
   - `ADVANCED.md` - Advanced techniques
   - `TROUBLESHOOTING.md` - Debug guides

### Pattern 2: Adding Frontend Guidelines

**User says:** "Add frontend development guidelines"

**Check their tech stack:**

```
What's your frontend stack?
1. Vue 3 with Composition API?
2. Which component library? (Dialtone, Vuetify, PrimeVue, etc.)
3. TypeScript?
4. Where is your frontend code? (e.g., src/, apps/web/src/)
```

**If Vue 3 + Dialtone:**

- Copy as-is, only customize pathPatterns

**If Vue 3 + different component library:**

- Offer to adapt (replace Dialtone examples with their library)

**If React/Angular/other:**

- Offer to extract framework-agnostic patterns
- File organization, performance, TypeScript standards transfer
- Component code does not transfer

**Integration steps:**

```bash
# 1. Copy the skill
cp -r /path/to/beacon/.claude/skills/frontend-dev-guidelines \
      $CLAUDE_PROJECT_DIR/.claude/skills/

# 2. Update skill-rules.json pathPatterns
# Edit to match their project structure
```

**Example pathPatterns:**

```json
{
  "frontend-dev-guidelines": {
    "fileTriggers": {
      "pathPatterns": ["src/**/*.vue", "src/**/*.ts", "src/components/**/*", "src/views/**/*", "src/composables/**/*"]
    }
  }
}
```

### Pattern 3: Adding Hooks

**User says:** "Set up skill activation hooks"

**Integration (fully generic, no customization):**

```bash
# 1. Copy hooks
cp /path/to/beacon/.claude/hooks/skill-activation-prompt.sh \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cp /path/to/beacon/.claude/hooks/skill-activation-prompt.ts \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cp /path/to/beacon/.claude/hooks/post-tool-use-tracker.sh \
   $CLAUDE_PROJECT_DIR/.claude/hooks/

# 2. Make executable
chmod +x $CLAUDE_PROJECT_DIR/.claude/hooks/*.sh

# 3. Install dependencies (for skill-activation-prompt)
cp /path/to/beacon/.claude/hooks/package.json \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cd $CLAUDE_PROJECT_DIR/.claude/hooks && npm install
```

**Add to settings.json:**

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/skill-activation-prompt.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|MultiEdit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/post-tool-use-tracker.sh"
          }
        ]
      }
    ]
  }
}
```

**⚠️ IMPORTANT:** If user already has settings.json, **merge** these sections, don't overwrite!

### Pattern 4: Adding Agents

**User says:** "Add the [agent-name] agent"

**Integration (standalone, no configuration):**

```bash
cp /path/to/beacon/.claude/agents/[agent-name].md \
   $CLAUDE_PROJECT_DIR/.claude/agents/
```

**That's it!** Agents work immediately.

**Check for hardcoded paths:**

Before copying, quickly read the agent file for hardcoded paths:

- `~/git/beacon-app/` → Should be `$CLAUDE_PROJECT_DIR` or `.`
- `/Users/username/Projects/` → Should be relative paths

**frontend-error-fixer special note:**

- May reference screenshot paths
- Ask: "Where should screenshots be saved?"

### Pattern 5: Adding Commands

**User says:** "Add the [command] slash command"

**Integration (standalone):**

```bash
cp /path/to/beacon/.claude/commands/[command].md \
   $CLAUDE_PROJECT_DIR/.claude/commands/
```

**Commands with path customization:**

- **dev-docs / dev-docs-update**: Ask "Where do you want dev docs stored?" (default: `docs/`)
- **component-create**: Ask "Where are your components?" (default: `src/components/`)

---

## Tech Stack Adaptation Guide

### When User's Stack Differs

**If they use Vue 3 but different component library:**

```
I see you're using [library]. The frontend-dev-guidelines skill uses Dialtone.
I can:

1. Adapt the skill by replacing Dialtone examples with [library] components
2. Extract framework-agnostic patterns (file organization, performance, TypeScript)
3. Copy as reference and you customize it later

Which would you prefer?
```

**If they use React/Angular/other framework:**

```
This repository's frontend-dev-guidelines is for Vue 3. I can:

1. Extract framework-agnostic patterns that transfer to [framework]:
   - File organization strategies (features/ pattern)
   - Performance optimization principles
   - TypeScript best practices
   - Loading/error state patterns

2. Use skill-developer to help you create [framework]-specific guidelines

3. Skip it and focus on framework-agnostic skills (debug-logger-enforcer, etc.)

Which would you prefer?
```

### What Transfers Across Frameworks

**Architecture & Organization:**

- ✅ File organization (features/ pattern)
- ✅ Component separation principles
- ✅ State management patterns (concepts transfer)
- ✅ Performance optimization strategies
- ✅ TypeScript best practices

**Framework-Specific Code:**

- ❌ Vue Composition API → Doesn't transfer to React
- ❌ Dialtone components → Different component libraries
- ❌ Pinia stores → Different state management
- ❌ Vue Router → Different routing
- ❌ `.vue` SFC structure → Different component format

---

## Common Questions

### "Which skills should I start with?"

**Recommended starter pack:**

1. **skill-activation-prompt hook** - Auto-suggests relevant skills
2. **post-tool-use-tracker hook** - Tracks file changes
3. **skill-developer** - For creating custom skills
4. **frontend-dev-guidelines** (if Vue 3 + similar stack)

**Don't add everything at once!** Start minimal, add more as needed.

### "How do I customize skill-rules.json?"

**User has simple structure:**

```json
{
  "frontend-dev-guidelines": {
    "fileTriggers": {
      "pathPatterns": ["src/**/*.vue", "src/**/*.ts"]
    }
  }
}
```

**User has monorepo:**

```json
{
  "frontend-dev-guidelines": {
    "fileTriggers": {
      "pathPatterns": ["apps/web/src/**/*.vue", "packages/ui/src/**/*.vue"]
    }
  }
}
```

**User has Nx workspace:**

```json
{
  "frontend-dev-guidelines": {
    "fileTriggers": {
      "pathPatterns": ["apps/*/src/**/*.vue", "libs/*/src/**/*.ts"]
    }
  }
}
```

### "Do I need all the agents?"

**No!** Copy only what you need:

**Essential agents:**

- `frontend-error-fixer` - If you have build/runtime errors
- `data-agent` - If you use IndexedDB or complex data layer

**Planning agents:**

- `plan-reviewer` - If you want plan review before implementation
- `refactor-planner` - If you have refactoring work

**Research agents:**

- `web-research-specialist` - If you need to research solutions online

**Add others as needed.**

### "Can I use this in a backend/fullstack project?"

**Yes!** But note:

- This repo is **frontend-only**
- Skills are Vue 3 + TypeScript focused
- Agents work for any project (framework-agnostic)
- Commands are frontend-focused but adaptable
- Hooks work universally

**For backend projects:**

- Use `skill-developer` to create backend-specific skills
- Copy framework-agnostic skills (debug-logger-enforcer, project-planning)
- All agents work for backend code
- Hooks work universally

---

## Verification Checklist

After integration, verify:

```bash
# 1. Hooks are executable
ls -la $CLAUDE_PROJECT_DIR/.claude/hooks/*.sh
# Should show: -rwxr-xr-x

# 2. skill-rules.json is valid JSON
cat $CLAUDE_PROJECT_DIR/.claude/skills/skill-rules.json | jq .
# Should parse without errors

# 3. Hook dependencies installed (for TypeScript hooks)
ls $CLAUDE_PROJECT_DIR/.claude/hooks/node_modules/
# Should show packages if package.json exists

# 4. settings.json is valid JSON
cat $CLAUDE_PROJECT_DIR/.claude/settings.json | jq .
# Should parse without errors
```

**Ask user to test:**

- "Try editing a .vue file - the skill should activate"
- "Try asking me 'help with Vue components' - I should suggest the skill"

---

## Common Mistakes to Avoid

### ❌ DON'T: Copy settings.json as-is

**Why:** It's configured for this specific project
**DO:** Extract only the hook sections you need and merge

### ❌ DON'T: Skip chmod +x for hooks

**Why:** Hooks won't execute without permission
**DO:** Always `chmod +x` after copying

### ❌ DON'T: Add all skills at once

**Why:** Overwhelming and may not all be relevant
**DO:** Start with 1-2 skills, add more as needed

### ❌ DON'T: Assume Vue 3 stack

**Why:** User may use React, Angular, Svelte, etc.
**DO:** Always ask about their tech stack first

### ❌ DON'T: Forget to update pathPatterns

**Why:** Skills won't activate if paths don't match
**DO:** Always customize pathPatterns for their structure

---

## Example Conversations

### Example 1: User Wants to Create a New Skill

**User:** "Help me create a skill for React coding standards"

**Claude:**

```
Great! I recommend using the skill-developer skill as your guide.
It's a comprehensive meta-skill with extensive documentation on:

- Creating skill structures
- Defining trigger patterns
- Using keyword/file/prompt triggers
- Progressive disclosure patterns
- Testing and debugging skills

Would you like me to:
1. Copy skill-developer to your project for reference
2. Use it to guide creating your React standards skill
```

**User:** "Yes, copy it"

**Claude:**

```bash
cp -r /path/to/beacon/.claude/skills/skill-developer \
      $CLAUDE_PROJECT_DIR/.claude/skills/
```

```
✅ Copied skill-developer!

Documentation included:
- SKILL.md - Main guide
- PATTERNS_LIBRARY.md - Common patterns
- TRIGGER_TYPES.md - Activation mechanisms
- SKILL_RULES_REFERENCE.md - Configuration
- TROUBLESHOOTING.md - Debug guide

Next: Open .claude/skills/skill-developer/SKILL.md to get started!
```

### Example 2: User Wants Frontend Guidelines

**User:** "Add frontend development guidelines to my project"

**Claude:**

```
I'll add the frontend-dev-guidelines skill. First, I need to understand
your tech stack:

1. Are you using Vue 3 with Composition API?
2. Which component library? (Dialtone, Vuetify, PrimeVue, Material, etc.)
3. Where is your frontend code located? (e.g., src/, apps/web/)
```

**User:** "Vue 3 with Vuetify, code is in src/"

**Claude:**

```
The frontend-dev-guidelines skill uses Vue 3 + Dialtone. Since you use
Vuetify, I can adapt it by replacing Dialtone examples with Vuetify.

I'll:
1. Copy the skill structure
2. Update component examples for Vuetify
3. Configure pathPatterns for src/
4. Keep: File organization, performance patterns, TypeScript standards

Sound good?
```

### Example 3: User Wants Hooks Setup

**User:** "Set up the skill activation hooks"

**Claude:**

```
I'll set up the auto-activation system. This includes:
1. skill-activation-prompt - Suggests skills based on your prompts
2. post-tool-use-tracker - Tracks file changes

These hooks are fully generic and work without customization.

Do you have .claude/settings.json already, or should I create one?
```

**User:** "I have settings.json"

**Claude:**

```bash
# Copy hooks
cp /path/to/beacon/.claude/hooks/skill-activation-prompt.sh \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cp /path/to/beacon/.claude/hooks/skill-activation-prompt.ts \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cp /path/to/beacon/.claude/hooks/post-tool-use-tracker.sh \
   $CLAUDE_PROJECT_DIR/.claude/hooks/

# Make executable
chmod +x $CLAUDE_PROJECT_DIR/.claude/hooks/*.sh

# Install dependencies
cp /path/to/beacon/.claude/hooks/package.json \
   $CLAUDE_PROJECT_DIR/.claude/hooks/
cd $CLAUDE_PROJECT_DIR/.claude/hooks && npm install
```

```
✅ Hooks installed!

Next: I'll add hook configurations to your settings.json (preserving existing config).
```

---

## Quick Reference

### What Needs Customization?

| Component                   | Tech Requirements | Customization        | What to Ask                               |
| --------------------------- | ----------------- | -------------------- | ----------------------------------------- |
| **skill-developer**         | None              | ✅ None              | Copy as-is                                |
| **frontend-dev-guidelines** | Vue 3/Dialtone    | ⚠️ Paths + framework | "Vue 3?" "Component lib?" "Where's code?" |
| **debug-logger-enforcer**   | None              | ✅ None              | Copy as-is                                |
| **project-planning**        | None              | ✅ None              | Copy as-is                                |
| **step-by-step-execution**  | None              | ✅ None              | Copy as-is                                |
| **skill-activation-prompt** | None              | ✅ None              | Copy as-is                                |
| **post-tool-use-tracker**   | None              | ✅ None              | Copy as-is                                |
| **All agents**              | Minimal           | ⚠️ Check paths       | May have hardcoded paths                  |
| **All commands**            | Minimal           | ⚠️ Check paths       | May reference docs/ paths                 |

### When to Recommend Skipping

| Component                   | Skip If...                                            |
| --------------------------- | ----------------------------------------------------- |
| **frontend-dev-guidelines** | Not using Vue 3 or vastly different component library |
| **data-agent**              | Not using IndexedDB or complex data layer             |

---

## Final Tips

**When user says "add everything":**

- Start with skill-activation hooks + skill-developer
- Add 1-2 relevant skills based on their needs
- Don't overwhelm them with all 5 skills + 10 agents

**When something doesn't work:**

- Check hooks are executable (`chmod +x`)
- Verify pathPatterns match their structure
- Validate JSON syntax in skill-rules.json
- Check hook dependencies installed

**When user is unsure:**

- Recommend starting with just hooks + skill-developer
- Add more skills/agents later as needs arise

**Always:**

- Ask about their tech stack first
- Explain what you're doing and why
- Show the commands you're running
- Verify integration after copying
- Provide clear next steps

---

**Remember:** This is a Vue 3 + TypeScript reference implementation. When integrating into other projects, focus on what transfers (patterns, architecture) vs. what's framework-specific (component code).
