# Claude Skills

20 portable AI workflows for maintaining code quality and productivity in any codebase. Download individual ZIPs—no cloning needed.

## Overview

Claude Skills are reusable AI patterns that help maintain code quality, enforce best practices, and automate repetitive development tasks in Claude Code. Each skill is a self-contained markdown file with YAML frontmatter that Claude automatically detects and activates based on your context.

**Key Benefits**:
- **Framework-agnostic**: Works with Vue, React, Angular, Svelte, or vanilla JavaScript
- **No dependencies**: Pure markdown files, no npm packages or plugins
- **Easy installation**: Download ZIP, extract to `.claude/skills/`, done
- **Fully customizable**: Edit markdown files to match your project's conventions
- **Portable**: Copy skills between projects, share with team via ZIP

## Available Skills (21)

### Frontend Development (3 skills)

#### frontend-dev-guidelines
**What it does**: Comprehensive Vue 3/TypeScript development patterns including IndexedDB data access, lazy loading, file organization, Dialtone styling, and performance optimization.

**Use when**: Creating components, views, features, working with data layers, styling, routing, or any frontend code.

**Download**: [frontend-dev-guidelines.zip](https://dialpad.github.io/design-tools/downloads/skills/frontend-dev-guidelines.zip)

#### dialtone-patterns
**What it does**: Vue 3 + Dialtone + Houston best practices. Enforces proper component usage, utility classes, and design system patterns.

**Use when**: Working with Dialtone components or building Vue 3 interfaces.

**Download**: [dialtone-patterns.zip](https://dialpad.github.io/design-tools/downloads/skills/dialtone-patterns.zip)

#### d3-visualization
**What it does**: Interactive data visualization patterns using d3.js for custom charts, graphs, network diagrams, and geographic visualizations.

**Use when**: Creating bespoke visualizations beyond standard charting libraries.

**Download**: [d3-visualization.zip](https://dialpad.github.io/design-tools/downloads/skills/d3-visualization.zip)

### Code Quality (5 skills)

#### code-comment-standards
**What it does**: Enforces code comment quality—documents current functionality in approachable format. No phase/task/step references. Focus on "what" not lengthy "why". TSDoc for public APIs.

**Use when**: Writing or reviewing code comments.

**Download**: [code-comment-standards.zip](https://dialpad.github.io/design-tools/downloads/skills/code-comment-standards.zip)

#### code-reuse-enforcer
**What it does**: Enforces checking existing code before creating new implementations. Follows USE → IMPROVE → ADD principle.

**Use when**: About to write new functions, components, or utilities.

**Download**: [code-reuse-enforcer.zip](https://dialpad.github.io/design-tools/downloads/skills/code-reuse-enforcer.zip)

#### debug-logger-enforcer
**What it does**: Enforces centralized debug logger functions instead of console statements. Supports custom debug loggers with global flag control.

**Use when**: Writing logging code or reviewing console statements.

**Download**: [debug-logger-enforcer.zip](https://dialpad.github.io/design-tools/downloads/skills/debug-logger-enforcer.zip)

#### log-signal-analyzer
**What it does**: Evaluates debug log signal-to-noise ratio. Identifies verbose "normal operation" logs to remove while preserving high-signal logs (errors, warnings, state changes).

**Use when**: Before commits, completing tasks, or when console is cluttered.

**Download**: [log-signal-analyzer.zip](https://dialpad.github.io/design-tools/downloads/skills/log-signal-analyzer.zip)

#### analyze-tests
**What it does**: Reads the source code first to understand what a feature does and how it can break, then evaluates whether the tests actually cover those failures. For each gap, explains what breaks if it goes untested and what regression CI would miss. For each problem test, explains the false confidence it creates. Ends with specific tests to add — not generic advice, but exact input/assert pairs.

**Use when**: Reviewing tests before a release, auditing AI-generated tests, asking "would these tests catch a regression?", or deciding what to write next. Invoke with `/analyze-tests <path>`.

**Download**: *(available after release)*

### Project Management (6 skills)

#### project-planning
**What it does**: Creates standardized, structured project plan documents with consistent formatting and clear implementation steps. Plans stored in `/docs/` with kebab-case naming.

**Use when**: Creating technical plans, feature specifications, or refactoring plans.

**Download**: [project-planning.zip](https://dialpad.github.io/design-tools/downloads/skills/project-planning.zip)

#### step-by-step-execution
**What it does**: Structured workflow for complex tasks requiring deliberate planning, step-by-step execution with pros/cons analysis, and built-in testing.

**Use when**: Tasks involve multiple interdependent steps or where incremental validation prevents cascading errors.

**Download**: [step-by-step-execution.zip](https://dialpad.github.io/design-tools/downloads/skills/step-by-step-execution.zip)

#### start-session
**What it does**: Starts a work session by finding your plan file, cross-referencing with git history and GitHub (when in a repo), loading context, and briefing you on where things stand. Works in any directory (git or non-git). Respects the `plansDirectory` setting.

**Use when**: Beginning work on a branch or project. Invoke with `/start-session`.

**Download**: [start-session.zip](https://dialpad.github.io/design-tools/downloads/skills/start-session.zip)

#### end-session
**What it does**: Closes a work session by updating the plan file with a structured session log, refreshing next steps, and archiving old entries. Migrates legacy `PLAN-*.md` files to the standard plans directory. Works in any directory (git or non-git).

**Use when**: Wrapping up work for the day or switching contexts. Invoke with `/end-session`.

**Download**: [end-session.zip](https://dialpad.github.io/design-tools/downloads/skills/end-session.zip)

#### shaping
**What it does**: Shapes a feature before building it. Iterates on both the problem (requirements) and solution (shapes) before committing to implementation. Produces fit checks, breadboards, and vertical slices.

**Use when**: Facing new features, ambiguous requests, or multiple valid approaches. Invoke with `/shaping`.

**Download**: [shaping.zip](https://dialpad.github.io/design-tools/downloads/skills/shaping.zip)

#### skill-developer
**What it does**: Create and manage Claude Code skills following Anthropic best practices. Covers skill structure, YAML frontmatter, trigger patterns, hooks, and progressive disclosure.

**Use when**: Creating new skills, modifying skill-rules.json, or debugging skill activation.

**Download**: [skill-developer.zip](https://dialpad.github.io/design-tools/downloads/skills/skill-developer.zip)

### Productivity (2 skills)

#### context-discovery
**What it does**: Discovers project stack, commands, architecture, and tools for repos that don't have a CLAUDE.md. Writes a PROJECT-CONTEXT.md cache that refreshes weekly. Only runs when no CLAUDE.md exists.

**Use when**: Working in a project without a CLAUDE.md and needing Claude to understand the codebase. Invoke with `/discover-project`.

**Download**: [context-discovery.zip](https://dialpad.github.io/design-tools/downloads/skills/context-discovery.zip)

#### morning-brief
**What it does**: Generates a daily morning brief by pulling your Google Calendar events, Jira tasks (in progress + to do), and any open Claude Code sessions with unfinished context. Saves a timestamped Markdown file to `~/Desktop/morning-briefs/` for history.

**Use when**: Starting your day. Invoke with `/morning` in any Claude Code session.

**Requires**: Google Calendar API credentials + Jira API token (see skill README for setup).

**Download**: [morning-brief.zip](https://dialpad.github.io/design-tools/downloads/skills/morning-brief.zip)

---

### Development Workflows (4 skills)

#### commit-message-helper
**What it does**: Enforces conventional commit message format with proper structure, imperative mood, and clear descriptions.

**Use when**: Creating commits.

**Download**: [commit-message-helper.zip](https://dialpad.github.io/design-tools/downloads/skills/commit-message-helper.zip)

#### component-dependency-enforcer
**What it does**: Prevents shared/reusable components from importing feature-specific state. Enforces proper data flow via props/events.

**Use when**: Creating or refactoring shared components.

**Download**: [component-dependency-enforcer.zip](https://dialpad.github.io/design-tools/downloads/skills/component-dependency-enforcer.zip)

#### doc-sync-enforcer
**What it does**: Ensures documentation matches code when committing/pushing changes. Automatically creates or updates docs for prototypes, environments, and shared components.

**Use when**: Committing changes that affect public APIs or component interfaces.

**Download**: [doc-sync-enforcer.zip](https://dialpad.github.io/design-tools/downloads/skills/doc-sync-enforcer.zip)

#### houston-enforcer
**What it does**: Enforces Houston CLI usage for prototype creation instead of manual file creation.

**Use when**: Creating new prototypes or project structures.

**Download**: [houston-enforcer.zip](https://dialpad.github.io/design-tools/downloads/skills/houston-enforcer.zip)

## Installation

### Method 1: Download ZIP (Recommended)

No repository cloning needed! Download individual skills and extract to your project.

1. **Download skill ZIP**:
   ```bash
   # Example: Download dialtone-patterns skill
   curl -L -O https://dialpad.github.io/design-tools/downloads/skills/dialtone-patterns.zip
   ```

2. **Extract to your project**:
   ```bash
   mkdir -p .claude/skills
   unzip dialtone-patterns.zip -d .claude/skills/
   ```

3. **Reload Claude Code** (if already running):
   - Type `/reload` in Claude Code
   - Or restart your Claude Code session

4. **Verify installation**:
   ```bash
   ls .claude/skills/dialtone-patterns
   # Should show: SKILL.md
   ```

Claude automatically detects skills in `.claude/skills/` and activates them based on trigger patterns.

### Method 2: Clone Repository

Install all 20 skills at once by cloning the design-tools repository.

```bash
# Clone repository
git clone https://github.com/dialpad/design-tools.git

# Copy all skills to your project
cd your-project
mkdir -p .claude/skills
cp -r /path/to/design-tools/claude-skills/.claude/skills/* .claude/skills/

# Verify
ls .claude/skills
# Should show all 20 skill directories
```

### Method 3: Direct Download (One-liner)

Download and install a skill with a single command.

```bash
# Replace 'dialtone-patterns' with any skill name
curl -L https://dialpad.github.io/design-tools/downloads/skills/dialtone-patterns.zip | \
  sh -c 'mkdir -p .claude/skills && cd .claude/skills && unzip -o -'
```

## Customization

Skills are markdown files you can edit to match your project's conventions. This is especially important for framework-agnostic skills.

### How to Customize

1. **Navigate to skill directory**:
   ```bash
   cd .claude/skills/frontend-dev-guidelines
   ```

2. **Edit main file**:
   ```bash
   # Open in your editor
   code SKILL.md
   ```

3. **Common customizations**:

   **Replace framework examples**:
   ```markdown
   <!-- Original (Vue 3) -->
   import { ref, computed } from 'vue'

   <!-- Your framework (React) -->
   import { useState, useMemo } from 'react'
   ```

   **Update file paths**:
   ```markdown
   <!-- Original -->
   Store components in `src/components/`

   <!-- Your project -->
   Store components in `app/components/`
   ```

   **Replace project names**:
   ```markdown
   <!-- Original -->
   Use {PROJECT_NAME} conventions

   <!-- Your project -->
   Use Acme App conventions
   ```

   **Change design system references**:
   ```markdown
   <!-- Original -->
   Use Dialtone components: `<DtButton>`

   <!-- Your design system -->
   Use Material-UI components: `<Button>`
   ```

4. **Save and reload**:
   ```bash
   # In Claude Code
   /reload
   ```

### Example: Making frontend-dev-guidelines React-friendly

```diff
# Before (Vue 3)
- Use `ref()` for reactive state
- Use `computed()` for derived state
- Use `defineAsyncComponent()` for lazy loading

# After (React)
+ Use `useState()` for component state
+ Use `useMemo()` for derived values
+ Use `React.lazy()` for code splitting
```

### Tips for Customization

- **Keep skill structure**: Don't modify YAML frontmatter unless you understand skill triggers
- **Test after changes**: Verify skill still activates by triggering it in Claude Code
- **Version control**: Commit customized skills to your repo so team shares conventions
- **Start small**: Customize one skill first, validate it works, then customize more

## How Skills Work

Skills activate automatically based on triggers. You don't need to manually invoke them.

**Trigger examples**:
- **Keyword**: Skill activates when you mention "commit message" → `commit-message-helper` loads
- **File pattern**: Editing `.vue` files → `frontend-dev-guidelines` activates
- **Intent**: Planning a feature → `project-planning` suggests structure

**Progressive disclosure**: Skills only show detailed guidance when relevant. Brief reminders for simple tasks, comprehensive instructions for complex ones.

## Examples

### Example 1: Enforcing Debug Logging

**Before** (without debug-logger-enforcer):
```javascript
console.log('User clicked button')
console.log('Fetching data...')
console.log('Data received:', data)
```

**After** (with debug-logger-enforcer):
```javascript
import { debugLog } from './utils/debugLogger'

// Only logs when DEBUG flag is enabled
debugLog('User clicked button')
debugLog('Fetching data...')
debugLog('Data received:', data)
```

**Result**: Clean production console, easy debugging in development.

### Example 2: Conventional Commits

**Before** (without commit-message-helper):
```bash
git commit -m "fixed bug"
git commit -m "updated component"
git commit -m "changes"
```

**After** (with commit-message-helper):
```bash
git commit -m "fix(auth): prevent token expiration on page refresh"
git commit -m "feat(ui): add dark mode toggle to settings"
git commit -m "refactor(api): extract error handling to middleware"
```

**Result**: Clear commit history, automated changelogs, better team communication.

### Example 3: Code Reuse Enforcement

**Scenario**: You need a function to format phone numbers.

**Without code-reuse-enforcer**:
Claude might write a new `formatPhone()` function immediately.

**With code-reuse-enforcer**:
Claude first searches existing code:
```bash
# Claude automatically runs
rg "formatPhone|phoneFormat" --type js
```

**Result**: Discovers existing `phoneFormatter.js` utility, uses it instead of creating duplicate code.

## Documentation

- **[Skill Reference](./docs/skill-reference.md)** - Detailed documentation for each skill
- **[Getting Started](./docs/getting-started.md)** - First-time setup guide
- **[How to Use](./docs/how-to-use.md)** - Triggers, activation, best practices
- **[CONTRIBUTING.md](../CONTRIBUTING.md)** - Creating and submitting new skills

## Troubleshooting

### Skill not activating

1. **Check file structure**:
   ```bash
   .claude/skills/skill-name/SKILL.md  # ✅ Correct
   .claude/skills/SKILL.md             # ❌ Wrong (missing skill-name dir)
   ```

2. **Verify YAML frontmatter**:
   ```yaml
   ---
   description: Your skill description
   ---

   # Skill content here
   ```

3. **Reload Claude Code**:
   ```bash
   /reload
   ```

### Skill conflicts with project conventions

Customize the skill! See [Customization](#customization) section above.

### Want to disable a skill temporarily

Rename the skill directory:
```bash
mv .claude/skills/skill-name .claude/skills/_skill-name-disabled
```

## Links

- **[Live Skill Browser](https://dialpad.github.io/design-tools/skills)** - Browse all 20 skills
- **[GitHub Repository](https://github.com/dialpad/design-tools)** - Source code and issues
- **[Download All Skills](https://dialpad.github.io/design-tools/downloads/skills/)** - ZIP files for all skills

## Contributing

We welcome contributions! See **[CONTRIBUTING.md](../CONTRIBUTING.md)** for:
- Creating new skills
- Improving existing skills
- Submitting bug fixes
- Documentation improvements

## Maintenance

**Owner**: Belu Montoya (belu.montoya@dialpad.com)
**Last Updated**: 2025-12-01
**Status**: Active
**Skills Count**: 20
