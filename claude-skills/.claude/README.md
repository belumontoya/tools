# Claude Code Configuration for Beacon

This directory contains Claude Code infrastructure including skills, hooks, agents, and commands customized for the Beacon project.

## Quick Start

### Prerequisites

Before using these resources, ensure you have:

- **Claude Code CLI** installed ([claude.com/claude-code](https://claude.com/claude-code))
- **Node.js 18+** and **npm** or **pnpm**
- **Basic CLI proficiency** (navigating directories, running commands)
- **Familiarity with Claude Code concepts** (agents, skills, commands, hooks)

**See [HOWTO.md - Prerequisites](./HOWTO.md#prerequisites) for complete details.**

### 1. Install Hook Dependencies

```bash
cd .claude/hooks && npm install
```

This installs TypeScript and dependencies needed for the skill activation system.

### 2. Verify Setup

```bash
# Check hooks are executable
ls -la .claude/hooks/*.sh

# Validate skill-rules.json
cat .claude/skills/skill-rules.json | jq .
```

You should see `-rwxr-xr-x` permissions on `.sh` files.

---

## Directory Structure

```
.claude/
├── README.md                    # This file
├── CLAUDE.md                    # Project guide for Claude
├── AGENTS.md                    # Architecture documentation
├── CLAUDE_INTEGRATION_GUIDE.md  # Integration instructions
├── settings.json                # Hook configuration
├── agents/                      # Specialized agents
│   ├── code-analyzer.md
│   ├── data-agent.md
│   └── meta-agent.md
├── commands/                    # Slash commands
│   ├── dev-docs.md
│   ├── dev-docs-update.md
│   └── route-research-for-testing.md
├── hooks/                       # Auto-activation hooks
│   ├── skill-activation-prompt.sh
│   ├── skill-activation-prompt.ts
│   ├── post-tool-use-tracker.sh
│   ├── package.json
│   └── README.md
└── skills/                      # Domain knowledge modules
    ├── skill-rules.json         # Activation triggers
    ├── README.md
    ├── debug-logger-enforcer/   # ⭐ Beacon-specific
    ├── project-planning/
    ├── skill-developer/
    └── step-by-step-execution/
```

---

## How It Works

### Skills System

Skills are modular knowledge bases that Claude loads when relevant. They activate based on:

1. **Prompt keywords** - Words in your messages (e.g., "debug logger")
2. **File patterns** - Which files you're editing (e.g., `.vue` files)
3. **Content patterns** - Code patterns detected (e.g., `console.log`)

### Hooks System

Hooks run at specific points in Claude's workflow:

- **UserPromptSubmit** - When you send a message → suggests relevant skills
- **PostToolUse** - After file edits → tracks modified files for context

---

## Active Skills for Beacon

### ✅ debug-logger-enforcer

**Purpose:** Enforces consistent debug logging patterns

**Triggers when:**

- Keywords: "console", "log", "debug", "logger"
- Editing: `.ts`, `.vue` files
- Code contains: `console.log`, `console.warn`, etc.

**What it enforces:**

- Use `useDebugLogger()` in Vue files
- Use `simpleDebugLog` in TypeScript files
- Never use raw `console.log()` statements
- Respects `window.DP3_DEBUG` flag

**Beacon-specific paths:**

```json
{
  "pathPatterns": ["src/**/*.ts", "src/**/*.vue"]
}
```

### ✅ frontend-dev-guidelines

**Purpose:** Vue 3 + Dialtone + TypeScript best practices

**Triggers when:**

- Keywords: "component", "Vue", "Dialtone", "dt-", "composable", "pinia"
- Editing: `.vue` files in `src/components/`, `src/views/`, `src/composables/`
- Code contains: Dialtone imports, `<dt-` components

**What it provides:**

- Vue 3 Composition API patterns
- Dialtone component usage
- LESS styling with `dp3-` prefix
- Pinia state management
- TypeScript best practices

**Note:** Currently contains React/MUI examples. Will be adapted for Vue/Dialtone.

### ✅ project-planning

**Purpose:** Strategic planning methodology

**Triggers when:**

- Keywords: "plan", "architecture", "design", "strategy"
- Creating comprehensive feature plans

**Generic** - Works for any project type

### ✅ skill-developer

**Purpose:** Meta-skill for creating new skills

**Triggers when:**

- Keywords: "skill system", "create skill", "skill-rules.json"
- Working with skill configuration

**Generic** - Use to create Beacon-specific skills

### ✅ step-by-step-execution

**Purpose:** Methodical implementation patterns

**Triggers when:**

- Keywords: "implement", "step by step", "methodical"
- Complex multi-step tasks

**Generic** - Systematic approach to any task

---

## Removed Skills (Not Applicable to Beacon)

### ❌ backend-dev-guidelines

- **Reason:** Designed for Express + Prisma backend
- **Beacon uses:** Frontend-only, IndexedDB
- **Status:** Removed from skill-rules.json

### ❌ route-tester

- **Reason:** Tests JWT cookie-based API routes
- **Beacon uses:** No backend API
- **Status:** Removed from skill-rules.json

### ❌ error-tracking

- **Reason:** Sentry-specific patterns
- **Beacon uses:** No Sentry integration
- **Status:** Removed from skill-rules.json

---

## Customizing for Beacon

### Adding a New Skill

1. **Create skill directory:**

   ```bash
   mkdir -p .claude/skills/my-skill/resources
   ```

2. **Create main skill file** (`.claude/skills/my-skill/SKILL.md`):

   ```markdown
   ---
   name: my-skill
   description: What this skill does for Beacon
   ---

   # My Skill

   ## Purpose

   [Why this exists for Beacon]

   ## When to Use

   [Scenarios where this activates]

   ## Patterns

   [Beacon-specific patterns]
   ```

3. **Add to skill-rules.json:**

   ```json
   {
     "my-skill": {
       "type": "domain",
       "enforcement": "suggest",
       "priority": "high",
       "promptTriggers": {
         "keywords": ["keyword1", "keyword2"]
       },
       "fileTriggers": {
         "pathPatterns": ["src/**/*.vue"]
       }
     }
   }
   ```

4. **Test activation:**
   - Edit a file matching your path pattern
   - Use a keyword in your prompt
   - Skill should appear as suggestion

### Customizing debug-logger-enforcer

**Current configuration:**

```json
{
  "pathPatterns": ["src/**/*.ts", "src/**/*.vue"]
}
```

**To narrow scope** (only specific directories):

```json
{
  "pathPatterns": ["src/composables/**/*.ts", "src/components/**/*.vue"]
}
```

**To add more triggers:**

```json
{
  "keywords": [
    "console",
    "log",
    "debug",
    "logger",
    "logging", // Add
    "debug output" // Add
  ]
}
```

---

## Settings Configuration

The `settings.json` file configures hook execution:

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

---

## Troubleshooting

### Skill Not Activating

**Check:**

1. Is skill in `.claude/skills/` directory?
2. Is skill listed in `skill-rules.json`?
3. Do `pathPatterns` match the files you're editing?
4. Are hooks executable? (`ls -la .claude/hooks/*.sh`)
5. Are hook dependencies installed? (`ls .claude/hooks/node_modules`)

**Debug:**

```bash
# Validate JSON syntax
cat .claude/skills/skill-rules.json | jq .

# Check hook output manually
echo '{"prompt": "test console log"}' | ./.claude/hooks/skill-activation-prompt.sh
```

### Skill Activating Too Often

**Update skill-rules.json:**

- Make keywords more specific
- Narrow `pathPatterns` to specific directories
- Add `pathExclusions` for test files

### Hook Errors

**Common issues:**

1. **"command not found: npx"** → Hook dependencies not installed
2. **"permission denied"** → Hooks not executable (`chmod +x`)
3. **"skill-rules.json not found"** → Check filename (singular, not plural)

---

## Best Practices

### Skill Design for Beacon

1. **Keep skills focused** - One clear purpose per skill
2. **Use Beacon terminology** - Reference actual composables, utils, components
3. **Match project structure** - Path patterns should align with `src/` structure
4. **Test thoroughly** - Verify activation in real scenarios
5. **Document clearly** - Explain why the skill exists for Beacon

### Enforcement Levels

- **"suggest"** - Appears as suggestion, doesn't block (use for most skills)
- **"block"** - Must use skill before proceeding (use sparingly, for critical patterns only)

**For Beacon, use "suggest" for:**

- Debug logger patterns ✅
- Component organization
- Data architecture guidance
- Performance optimization

**Use "block" only for:**

- Security-critical patterns
- Breaking changes (like the MUI v6→v7 example)

---

## Future Enhancements

### Potential Beacon-Specific Skills

**vue-dialtone-patterns**

- Dialtone component usage patterns
- LESS styling conventions (`dp3-` prefix)
- Responsive design with Beacon's composables

**indexeddb-patterns**

- Conversation Index architecture
- Cache-first patterns
- Dexie.js best practices
- Schema versioning

**beacon-architecture**

- Three-layer architecture (App → State → Persistence)
- Composable patterns
- Pinia store structure
- Event hydration

**performance-optimization**

- Lazy loading patterns
- Cache optimization
- Vue 3 Composition API performance

---

## Resources

- **Main Documentation:** [CLAUDE.md](./CLAUDE.md)
- **Architecture Guide:** [AGENTS.md](./AGENTS.md)
- **Integration Guide:** [CLAUDE_INTEGRATION_GUIDE.md](./CLAUDE_INTEGRATION_GUIDE.md)
- **Hooks Documentation:** [hooks/README.md](./hooks/README.md)
- **Skills Documentation:** [skills/README.md](./skills/README.md)

---

## Contributing

Found ways to improve these resources? We welcome contributions!

**See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines**, including:

- Decision tree for contribution eligibility
- How to use `meta-agent` to create new agents
- How to use `skill-developer` skill to create new skills
- Abstraction checklist and best practices
- Submission workflow

**Quick test**: Does your improvement work in ≥3 projects without modification? If yes, consider contributing!

---

## Questions?

For issues or questions about Claude Code setup:

1. Check this README
2. Review [HOWTO.md](./HOWTO.md) for installation and customization
3. See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution questions
4. Review [CLAUDE_INTEGRATION_GUIDE.md](./CLAUDE_INTEGRATION_GUIDE.md) for integration details
5. See [hooks/README.md](./hooks/README.md) for hook-specific issues
