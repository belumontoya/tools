---
name: dialtone-check
description: Scan files for Dialtone design system compliance — find raw px values, hardcoded colors, and missing tokens. Use proactively when writing or reviewing UI code with custom CSS.
---

# Dialtone Compliance Check

Scans `.vue`, `.css`, and `.scss` files for hardcoded values that should use Dialtone design tokens instead.

## When to Use

- After writing or editing UI styles
- During code reviews on PRs with UI changes
- When migrating legacy CSS to Dialtone tokens
- When the `dialtone-design-advocate` agent or `/dialtone-check` command is invoked

## What It Checks

1. **Hardcoded hex colors** — e.g., `color: #1C1C1C` should use `var(--dt-color-foreground-primary)`
2. **Raw px/rem values** — e.g., `padding: 16px` should use `var(--dt-space-500)`
3. **Custom font sizes** — e.g., `font-size: 48px` should use `var(--dt-font-size-500)`
4. **Missing Dialtone tokens** — any inline style or custom CSS that has a Dialtone equivalent

## How to Find the Right Token

Use the Dialtone MCP tool `mcp__dialtone__search_tokens` to look up the correct replacement token for each hardcoded value found.

### Search examples:
- `mcp__dialtone__search_tokens` with query `"font size 500"` — finds font size tokens
- `mcp__dialtone__search_tokens` with query `"space 8px"` — finds spacing tokens
- `mcp__dialtone__search_tokens` with query `"color #1C1C1C"` — finds color tokens
- `mcp__dialtone__search_tokens` with query `"size 400"` — finds size tokens

### Dialtone MCP Installation

To use the MCP tools, add the Dialtone MCP server to your Claude Code configuration:

```bash
claude mcp add dialtone -- npx -y @AshMartian/dialtone-mcp
```

This gives you access to three tools:
- `mcp__dialtone__search_tokens` — search design tokens (colors, spacing, fonts, shadows)
- `mcp__dialtone__search_components` — search Dialtone Vue components
- `mcp__dialtone__search_utility_classes` — search Dialtone utility CSS classes

## Priority Levels

Findings should be prioritized:

| Priority | What | Why |
|----------|------|-----|
| **Critical** | Hardcoded colors (hex/rgb) | Breaks dark mode and theming |
| **High** | Raw spacing values (px/rem for padding, margin, gap) | Inconsistent with design system scale |
| **Medium** | Custom font sizes and weights | Diverges from type scale |
| **Low** | Other hardcoded values (border-radius, shadows, z-index) | Minor inconsistency |

## Output Format

For each finding, provide:

```
File: src/components/MyComponent.vue
Line: 42
Before: font-size: 48px
After:  font-size: var(--dt-font-size-500)  /* 38px — closest token */
```

Always cite the exact token name and its resolved value so the developer can decide if the closest match is acceptable or if the design needs adjustment.
