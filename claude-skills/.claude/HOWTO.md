# How to Use This Claude Code Resource Library

This repository contains reusable Claude Code agents, skills, commands, and hooks designed for frontend development teams. Most items work out-of-the-box, while some require customization for your specific project.

---

## Prerequisites

Before using this Claude Code resource library, ensure you have:

### Required

- **Claude Code CLI** installed and configured
  - Download from [claude.com/claude-code](https://claude.com/claude-code)
  - Verify installation: Run `claude --version` in your terminal
  - Complete initial setup wizard

- **Basic CLI proficiency**
  - Comfortable navigating directories (`cd`, `ls`)
  - Understanding of environment variables
  - Ability to run npm/pnpm commands

- **Node.js 18+** and **npm** or **pnpm**
  - Required for hook dependencies
  - Check: `node --version && npm --version`

### Recommended

- **Familiarity with Claude Code concepts**
  - **Agents**: Specialized AI workers for specific tasks (e.g., code-analyzer, meta-agent)
  - **Skills**: Domain knowledge modules that activate contextually (e.g., debug-logger-enforcer)
  - **Commands**: Custom slash commands you can invoke (e.g., `/dev-docs`, `/bug-hunt`)
  - **Hooks**: Scripts that run at specific workflow points (e.g., when you submit a prompt)
  - See [Claude Code docs](https://docs.claude.com/claude-code) if new to these concepts

- **Git knowledge**
  - For version control of your `.claude/` folder
  - Useful for tracking customizations

### Project-Specific

Your project should have (for full compatibility):

- **Frontend framework**: Vue 3, React, or similar
- **TypeScript**: Most patterns assume TypeScript
- **Component architecture**: Component-based structure
- **Build system**: Vite, webpack, or similar

**Not using these?** 70% of resources still work (agents, most commands, project planning skills).

---

## Quick Start: What Can I Use Right Now?

### Decision Tree

```text
Is your project Vue 3 + TypeScript + component-based?
  ├─ YES → 90% of items work with minimal changes (15-30 min setup)
  └─ NO → 70% of items still work (agents, most commands)
          └─ Skills/commands may need adaptation for your framework
```

## Installation

### Option 1: Installation Script (Recommended)

```bash
# From design-tools repository
./scripts/install-claude-resources.sh /path/to/your-project

# Or run from any directory
curl -s https://raw.githubusercontent.com/dialpad/design-tools/main/scripts/install-claude-resources.sh | bash -s /path/to/your-project
```

The script will:
- Copy all resources to your project
- Install hook dependencies automatically
- Create version tracking file
- Provide detailed next steps

### Option 2: Manual Copy

```bash
cp -r /path/to/design-tools/.claude /path/to/your-project/
cd /path/to/your-project/.claude/hooks
npm install
```

### Version Management

**Check your installed version:**
```bash
cat .claude/.version
```

**Check available version:**
```bash
cd /path/to/design-tools
cat .claude/.version
```

**View changes between versions:**
```bash
cat /path/to/design-tools/.claude/CHANGELOG.md
```

**Upgrade to latest version:**
```bash
cd /path/to/design-tools
git pull
./scripts/install-claude-resources.sh /path/to/your-project
```

The installer will:
- Detect existing installation
- Show version comparison
- Create automatic backup before upgrading
- Preserve your customizations in backup

---

## Items by Readiness Level

### ✅ Ready to Use (No Customization Required)

These items work immediately in any frontend project:

#### **Agents** (`.claude/agents/`)
- `code-analyzer.md` - Deep code analysis and pattern detection
- `meta-agent.md` - High-level project orchestration
- `auto-error-resolver.md` - Automatic TypeScript/compilation error fixes
- `frontend-error-fixer.md` - Browser and build error resolution
- `plan-reviewer.md` - Review development plans before implementation
- `refactor-planner.md` - Create comprehensive refactoring plans
- `code-refactor-master.md` - Execute complex refactoring operations
- `web-research-specialist.md` - Research solutions and best practices
- `documentation-architect.md` - Create and maintain documentation

#### **Commands** (`.claude/commands/`)
- `/bug-hunt` - Systematically hunt for bugs in components/features
- `/deps-audit` - Audit dependencies for security and updates
- `/dev-docs` - Create comprehensive development documentation
- `/dev-docs-update` - Update docs before context reset
- `/feature-start` - Begin new feature with analysis and planning
- `/fix-quick` - Apply common quick fixes (linting, formatting, etc.)
- `/perf-check` - Analyze performance issues
- `/pr-prep` - Prepare changes for pull request
- `/test-create` - Generate comprehensive tests
- `/migrate-component` - Migrate components to latest patterns

#### **Skills** (`.claude/skills/`)
- `project-planning/` - Strategic planning methodology (framework-agnostic)
- `step-by-step-execution/` - Methodical implementation patterns (framework-agnostic)

#### **Hooks** (`.claude/hooks/`)
- All hooks work universally (skill activation system)
- Just run `npm install` in `.claude/hooks/`

---

### ⚠️ Needs Minimal Customization (15-30 minutes)

These items need path patterns and project-specific names updated:

#### `frontend-dev-guidelines/` - Vue 3 + TypeScript best practices

**What to customize:**

- CSS class prefix (currently `beacon-{component-name}`)
- Project-specific architecture references (IndexedDB paths, table names)
- Example component names

**How to customize:**

1. Open `.claude/skills/frontend-dev-guidelines/SKILL.md`
2. Find all instances of `beacon-` prefix (lines 42, 248, 440, 472, 565, etc.)
3. Replace with your project's prefix (e.g., `myapp-`, `ds-`, etc.)
4. Update project-specific paths in data management section (if not using IndexedDB)
5. Review resource files in `resources/` folder for additional references

**Example:**

```less
// BEFORE (Beacon-specific)
.beacon-component { padding: var(--dt-space-500); }

// AFTER (your project)
.myapp-component { padding: var(--dt-space-500); }
```

**Note:** Most patterns are generic Vue 3 + Dialtone. Only class prefixes and specific architecture examples need changes.

**Estimated time:** 20 minutes

---

#### `skill-rules.json` - Skill activation triggers

**What to customize:**

- File path patterns (e.g., `src/**/*.vue` → your structure)
- Project-specific keywords
- Descriptions mentioning "Beacon"

**How to customize:**

1. Open `.claude/skills/skill-rules.json`
2. Update `pathPatterns` to match your source directory
3. Update `keywords` to include your project terminology
4. Replace "Beacon" in descriptions with your project name

**Example:**

```json
// BEFORE (Beacon-specific)
"pathPatterns": ["src/**/*.vue"]
"description": "Enforces Beacon's debug logging patterns"

// AFTER (your project)
"pathPatterns": ["app/**/*.tsx"]
"description": "Enforces MyApp's debug logging patterns"
```

**Estimated time:** 20-30 minutes

---

#### `component-create.md` - Component scaffolding

**What to customize:**

- CSS class prefix (currently `beacon-{component-name}`)
- Import path aliases
- Component directory structure

**How to customize:**

1. Open `.claude/commands/component-create.md`
2. Find all instances of `beacon-` and replace with your prefix
3. Update directory paths if your structure differs (e.g., `components/` → `app/components/`)
4. Adjust Dialtone references if using different UI library

**Example:**

```vue
// BEFORE
<div :class="rootClasses">
const rootClasses = computed(() => ['beacon-user-card', props.class]);

// AFTER (for your project)
<div :class="rootClasses">
const rootClasses = computed(() => ['myapp-user-card', props.class]);
```

**Estimated time:** 15 minutes

---

### 🔧 Needs Deep Customization (30-60 minutes)

These items are templates that require significant project-specific configuration:

#### `data-agent.md` - Data architecture expert

**Status:** Template provided (`data-agent-TEMPLATE.md`)

**What to customize:**

- Your data storage system (IndexedDB, API, state management)
- Your project's data architecture patterns
- Specific file paths and interfaces
- Technology stack details

**When to use:**

- If you have complex data architecture needs
- If you want Claude to understand your specific data patterns
- If you need help with schema migrations or audit trails

**How to customize:**

1. Copy `data-agent-TEMPLATE.md` → `data-agent.md`
2. Fill in sections marked with `[YOUR_PROJECT]`
3. Add your data file locations
4. Document your state management approach
5. List your data-related composables/utilities

**Estimated time:** 45-60 minutes

**Note:** Most teams won't need this agent unless they have complex data architecture requirements.

---

#### `debug-logger-enforcer` - Consistent logging patterns

**Status:** Generic version provided with framework examples

**What to customize:**

- Your project's logging functions/utilities
- Debug mode flag names
- Logging patterns and conventions

**When to use:**

- If you have a centralized logging system
- If you want to prevent raw `console.log` usage
- If you have debug mode flags

**How to customize:**

1. Open `.claude/skills/debug-logger-enforcer/SKILL.md`
2. Replace example function names with yours:
   - `useDebugLogger()` → your Vue logging composable
   - `simpleDebugLog` → your TypeScript logging utility
   - `window.DP3_DEBUG` → your debug flag
3. Update code examples in `references/correct-patterns.md`

**Example:**

```typescript
// BEFORE (Beacon-specific)
import { useDebugLogger } from '@/utils/debugLogger';
const debugLogger = useDebugLogger();

// AFTER (your project)
import { useLogger } from '@/composables/useLogger';
const logger = useLogger();
```

**Estimated time:** 20-30 minutes

**Note:** If you don't have a centralized logging system, you can skip this skill or use it as-is to understand the pattern.

---

## Integration Checklist

Follow these steps to integrate into your project:

- [ ] **Copy files:** `cp -r .claude/ /your-project/`
- [ ] **Install dependencies:** `cd .claude/hooks && npm install`
- [ ] **Customize `skill-rules.json`:** Update paths and keywords (20-30 min)
- [ ] **Customize `frontend-dev-guidelines/`:** Update CSS prefix and project references (20 min)
- [ ] **Update `component-create.md`:** Change class prefix (15 min)
- [ ] **Review `settings.json`:** Ensure it matches your Claude Code setup
- [ ] **Test skill activation:** Send a prompt with a keyword (e.g., "create component")
- [ ] **Optional: Customize `data-agent.md`** (45-60 min if needed)
- [ ] **Optional: Customize `debug-logger-enforcer`** (20-30 min if needed)

---

## Quick Reference Table

| Item | Type | Ready? | Customization | Time | Priority |
|------|------|--------|---------------|------|----------|
| code-analyzer | Agent | ✅ Yes | None | 0 min | High |
| meta-agent | Agent | ✅ Yes | None | 0 min | High |
| data-agent | Agent | 🔧 Template | High | 60 min | Low* |
| frontend-error-fixer | Agent | ✅ Yes | None | 0 min | High |
| bug-hunt | Command | ✅ Yes | None | 0 min | Medium |
| component-create | Command | ⚠️ Customize | Medium | 15 min | High** |
| dev-docs | Command | ✅ Yes | None | 0 min | Medium |
| feature-start | Command | ✅ Yes | None | 0 min | High |
| pr-prep | Command | ✅ Yes | None | 0 min | High |
| test-create | Command | ✅ Yes | None | 0 min | High |
| project-planning | Skill | ✅ Yes | None | 0 min | Medium |
| debug-logger-enforcer | Skill | 🔧 Adapt | Medium | 30 min | Low* |
| frontend-dev-guidelines | Skill | ⚠️ Customize | Low | 20 min | High*** |
| Hooks | System | ✅ Yes | None | 5 min | High |
| skill-rules.json | Config | ⚠️ Required | Medium | 30 min | **Critical** |
| settings.json | Config | ⚠️ Review | Low | 5 min | High |

\* *Only needed if you have specific architecture requirements*
\*\* *Only if you frequently scaffold components*
\*\*\* *High priority for Vue 3 projects - provides comprehensive best practices*

---

## Testing Your Setup

After customization, test that everything works:

### 1. Test Skill Activation

Send a prompt with a keyword from `skill-rules.json`:

```text
"I need to add a console.log statement"
```

You should see the debug-logger-enforcer skill suggested.

### 2. Test a Command

Run a simple command:

```text
/fix-quick
```

Should run linting/formatting operations.

### 3. Test an Agent

Ask Claude to use an agent:

```text
"Use the code-analyzer agent to review this component for issues"
```

---

## Troubleshooting

### Skills not activating

- ✅ Check that hooks are installed: `ls .claude/hooks/node_modules`
- ✅ Verify hooks are executable: `ls -la .claude/hooks/*.sh`
- ✅ Validate JSON syntax: `cat .claude/skills/skill-rules.json | jq .`
- ✅ Check path patterns match your files

### Commands not found

- ✅ Ensure files are in `.claude/commands/`
- ✅ You must restart Claude Code after adding a new command
- ✅ Check that files have `.md` extension
- ✅ Verify Claude Code is looking at project's `.claude/` directory

### Hooks not running

- ✅ Run `npm install` in `.claude/hooks/`
- ✅ Check permissions: `chmod +x .claude/hooks/*.sh`
- ✅ Review `.claude/settings.json` hook configuration

---

## Example: How Beacon Project Uses This

The Beacon project (where these resources originated) is a Vue 3 + TypeScript application with:

- **Dialtone UI components**
- **IndexedDB data layer**
- **Pinia state management**
- **LESS styling with `dp3-` prefix**

See `EXAMPLES.md` for detailed examples of how Beacon customized and uses these resources.

---

## Getting Help

- **Claude Code Docs:** <https://docs.claude.com/claude-code>
- **Repository Issues:** [Create an issue for questions or improvements]
- **Team Resources:** [Link to your team's internal docs if applicable]

---

## Contributing Back

If you create useful customizations or new skills/agents/commands, consider contributing back!

**See [CONTRIBUTING.md](./CONTRIBUTING.md) for complete guidelines**, including:

- **Decision tree matrix** - Is your contribution generic enough to share?
- **Using built-in tools**:
  - Use `meta-agent` to create new agents (recommended)
  - Use `skill-developer` skill to create new skills (recommended)
- **Abstraction checklist** - How to make project-specific code reusable
- **Contribution workflow** - Fork, branch, test, submit PR
- **Examples** - What to contribute vs. keep private

**Quick check**: Does your improvement work without modification in ≥3 different projects? If yes, it's likely a good contribution candidate!

---

## Next Steps

1. **Start small:** Begin with ready-to-use agents and commands
2. **Customize incrementally:** Add `skill-rules.json` customization first
3. **Expand as needed:** Create project-specific skills when patterns emerge
4. **Share with team:** Document your customizations for teammates

Good luck! 🚀
