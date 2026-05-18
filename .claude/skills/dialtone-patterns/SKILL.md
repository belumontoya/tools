---
name: dialtone-patterns
description: Vue 3 + Dialtone + Houston best practices for Design Studio
---

# Dialtone Patterns

**Tech stack:** Vue 3 Composition API + Dialtone Design System

## CRITICAL: Dialtone MCP Tools

**MANDATORY: Use Dialtone MCP tools for ANY Dialtone implementation:**

### When to Use Each Tool:

**`mcp__dialtone__search_tokens`**
- BEFORE using ANY design token (colors, spacing, fonts, shadows, etc)
- BEFORE setting any CSS variable
- When you need specific values (colors, sizes, etc)
- Examples: "color purple", "space 400", "shadow medium"

**`mcp__dialtone__search_components`**
- BEFORE implementing ANY UI element
- When adding buttons, modals, inputs, cards, dropdowns, etc
- To find correct props and usage patterns
- Examples: "button", "modal", "input", "card"

**`mcp__dialtone__search_utility_classes`**
- BEFORE writing ANY inline styles or custom CSS
- For layout (padding, margin, display, flex, grid)
- For sizing (width, height)
- Examples: "padding 16", "display flex", "width 100%"

### Process:

1. User asks for a feature with Dialtone
2. Search MCP FIRST (tokens, components, or utilities)
3. Use the results from MCP
4. NEVER guess or hardcode Dialtone tokens/classes

**Common mistakes:**
- Using tokens that don't exist (`--dt-color-pink-400`, `--dt-color-lilac-400`)
- Guessing utility class names without searching
- Writing custom CSS instead of using utilities
- Assuming component prop names without checking

**If you skip MCP search, you WILL break things.**

---

**Quick patterns:**

**State management:** See `docs/reference/state-management.md`
**Settings panel:** See `docs/reference/meta-file-structure.md`
**Component usage:** See `docs/reference/shared-component-guidelines.md`
**File structure:** See `docs/reference/prototype-structure.md`
**Environment usage:** See `docs/environments/INDEX.md`
