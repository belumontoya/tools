# Agents

Specialized agents for complex, multi-step tasks in the Beacon Vue.js application.

---

## What Are Agents?

Agents are autonomous Claude instances that handle specific complex tasks. Unlike skills (which provide inline guidance), agents:

- Run as separate sub-tasks
- Work autonomously with minimal supervision
- Have specialized tool access
- Return comprehensive reports when complete

**Key advantage:** Agents are **standalone** - just copy the `.md` file and use immediately!

---

## Available Agents (9)

### auto-error-resolver ✅ Vue-Optimized

**Purpose:** Automatically fix TypeScript and Vue compilation errors

**When to use:**

- Build failures with TypeScript errors (`pnpm build` or `pnpm type-check`)
- Vue component type errors
- After refactoring that breaks types
- Systematic error resolution needed

**Integration:** Adapted for Vue 3/Vite/TypeScript

---

### code-analyzer

**Purpose:** Analyze code for bugs, security issues, and performance problems

**When to use:**

- Need comprehensive code quality review
- Looking for security vulnerabilities
- Identifying performance bottlenecks
- Finding anti-patterns and code smells

**Integration:** ✅ Works with any language/framework

---

### code-refactor-master ✅ Vue-Optimized

**Purpose:** Plan and execute comprehensive refactoring for Vue components

**When to use:**

- Reorganizing component file structures
- Breaking down large Vue components (>300 lines)
- Updating import paths after file moves
- Standardizing loading patterns with Dialtone components
- Converting Options API to Composition API

**Integration:** Adapted for Vue 3/Dialtone patterns

---

### data-agent ✅ Beacon-Specific

**Purpose:** Architecture and implementation for Beacon's data layer

**When to use:**

- Designing auditable data structures
- Implementing audit trails
- Creating TypeScript interfaces for data
- Working with IndexedDB/Dexie
- Enhancing workbench data views

**Integration:** Pre-configured for Beacon's architecture

---

### documentation-architect

**Purpose:** Create comprehensive documentation

**When to use:**

- Documenting new features
- Creating API documentation
- Writing developer guides
- Generating architectural overviews

**Integration:** ✅ Copy as-is

---

### frontend-error-fixer ✅ Vue-Optimized

**Purpose:** Debug and fix Vue frontend errors

**When to use:**

- Browser console errors
- Vue 3 reactivity issues
- TypeScript compilation errors
- Vite build failures
- Composition API errors

**Integration:** Adapted for Vue 3/Vite/TypeScript

---

### meta-agent

**Purpose:** Generate new agent configurations

**When to use:**

- Creating custom agents for specific tasks
- Need a specialized agent not in this list
- Want to automate a complex workflow

**Integration:** ✅ Copy as-is

---

### plan-reviewer

**Purpose:** Review development plans before implementation

**When to use:**

- Before starting complex features
- Validating architectural plans
- Identifying potential issues early
- Getting second opinion on approach

**Integration:** ✅ Copy as-is

---

### refactor-planner

**Purpose:** Create comprehensive refactoring strategies

**When to use:**

- Planning code reorganization
- Modernizing legacy code
- Breaking down large files
- Improving code structure

**Integration:** ✅ Copy as-is

---

### web-research-specialist

**Purpose:** Research technical issues online

**When to use:**

- Debugging obscure errors
- Finding solutions to problems
- Researching best practices
- Comparing implementation approaches

**Integration:** ✅ Copy as-is

---

## How to Use Agents

Simply ask Claude to use an agent for a specific task:

**Examples:**

- "Use the auto-error-resolver agent to fix these TypeScript errors"
- "Use the code-refactor-master agent to break down this large component"
- "Use the frontend-error-fixer agent to debug this console error"
- "Use the data-agent to design audit trails for the contacts data"

---

## When to Use Agents vs Skills vs Commands

| Use Agents When...                 | Use Skills When...          | Use Commands When...         |
| ---------------------------------- | --------------------------- | ---------------------------- |
| Task requires multiple steps       | Need inline guidance        | Need quick, specific action  |
| Complex analysis needed            | Checking best practices     | Repetitive task              |
| Autonomous work preferred          | Want to maintain control    | Single operation             |
| Task has clear end goal            | Ongoing development work    | Well-defined transformation  |
| Example: "Refactor all components" | Example: "Writing new code" | Example: "/component-create" |

**They work together:**

- Command creates initial structure (`/component-create`)
- Skill guides implementation (development patterns)
- Agent reviews or refactors the result

---

## Agent Quick Reference

| Agent                   | Specialization    | Framework     | Customization   |
| ----------------------- | ----------------- | ------------- | --------------- |
| auto-error-resolver     | Error fixing      | Vue 3/Vite    | ✅ Beacon-ready |
| code-analyzer           | Code quality      | Any           | ✅ None needed  |
| code-refactor-master    | Refactoring       | Vue 3         | ✅ Beacon-ready |
| data-agent              | Data architecture | Vue/IndexedDB | ✅ Beacon-ready |
| documentation-architect | Documentation     | Any           | ✅ None needed  |
| frontend-error-fixer    | Debugging         | Vue 3/Vite    | ✅ Beacon-ready |
| meta-agent              | Agent creation    | N/A           | ✅ None needed  |
| plan-reviewer           | Plan validation   | Any           | ✅ None needed  |
| refactor-planner        | Planning          | Any           | ✅ None needed  |
| web-research-specialist | Research          | Any           | ✅ None needed  |

---

## Creating Your Own Agents

Use the `meta-agent` to create custom agents, or follow this pattern:

```markdown
---
name: agent-name
description: When to use this agent
tools: [Read, Write, Edit, Grep, Bash]
---

# Agent Name

## Purpose

What this agent does

## Instructions

Step-by-step instructions for autonomous execution

## Expected Output

What format to return results in
```

**Tips:**

- Be very specific in instructions
- Break complex tasks into numbered steps
- Specify exactly what to return
- Include examples of good output
- List available tools explicitly

---

## Troubleshooting

### Agent not found

**Check:**

```bash
# Is agent file present?
ls -la .claude/agents/[agent-name].md
```

### Agent fails with errors

**Common causes:**

- Wrong framework assumptions (check if Vue-optimized)
- Missing dependencies (run `pnpm install`)
- TypeScript strict mode issues (no `any` types allowed)

---

## Next Steps

1. **Try the specialized agents** - Especially the Vue-optimized ones
2. **Use commands first** - `/component-create`, `/test-create` for quick tasks
3. **Apply skills during development** - Get guided best practices
4. **Deploy agents for complex work** - Refactoring, debugging, analysis

**Related:** See [Claude Commands](../docs/development/claude-commands.md) for quick actions
