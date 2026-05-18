---
name: component-splitter
description: Split oversized files into smaller, focused pieces. Handles Vue SFCs, JavaScript, TypeScript, CSS, and PostCSS. Invoke with /split.
---

# Component Splitter

Breaks down large files into smaller, focused pieces while keeping the project working at every step. Works with any file type — Vue SFCs, JavaScript, TypeScript, CSS, PostCSS — and adapts the split strategy to each.

## How to use

```
/split src/components/BigThing.vue        — split a single file
/split src/prototypes/dashboard/          — scan a folder, pick files to split
/split                                    — asks what to split
```

## How it works

1. **Analyze** — reads the file, its siblings, parent folder, and import graph to understand context
2. **Plan** — proposes a split plan (what goes where, new file names, folder placement)
3. **Approve** — you confirm or adjust before any code changes
4. **Extract + Wire + Comment** — creates new files, wires imports, comments out originals (never deletes)
5. **Build + Visual verify** — runs build, starts dev server, asks you to check the UI
6. **Clean up or fix loop** — you confirm it looks good → removes commented code; something's broken → fixes and re-verifies

## Split philosophy

Splits by **visual section** (header, sidebar, form, card) — how designers think about UI — not by technical category. A `HeaderSection.vue` is better than a `TemplatePartTwo.vue`.

## Safety

- Original code is **commented out, never deleted** until you explicitly sign off
- One file at a time in batch mode — never starts file 2 until file 1 is verified
- Discovers project structure from context — no hardcoded conventions
