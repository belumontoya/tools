# Component Splitter

A Claude Code skill that splits oversized files into smaller, focused pieces — Vue SFCs, JavaScript, TypeScript, CSS, and PostCSS.

---

## Installation

### 1. Copy the skill folder

Copy the entire `component-splitter/` folder to your Claude skills directory:

```bash
cp -r component-splitter ~/.claude/skills/
```

That's it. Everything the skill needs is inside that folder.

---

### 2. Use it

Type `/split` in any Claude Code session:

```
/split src/components/BigThing.vue        — split a single file
/split src/prototypes/dashboard/          — scan a folder, pick files to split
/split                                    — asks what to split
```

---

## What it does

1. **Analyzes** the file — line count, structure, imports, surrounding folder conventions
2. **Proposes a plan** — what to extract, where to put it, new file names
3. **Waits for your approval** before touching any code
4. **Extracts** code into new files, wires up imports, and **comments out** the originals (never deletes)
5. **Runs build** to catch compile errors
6. **Starts dev server** and asks you to **visually verify** the UI
7. **Cleans up** commented code only after you confirm everything works — or loops on fixes until it does

---

## Requirements

- **Claude Code CLI** installed and configured
- A project with a build/dev command (`npm run build`, `npm run dev`, or similar)
- No other dependencies

---

## Supported file types

| Type | Split strategy |
|---|---|
| **Vue SFC** (`.vue`) | By visual section — header, sidebar, form, card, etc. |
| **CSS / PostCSS** (`.css`, `.pcss`) | By selector group — header styles, card styles, utilities |
| **JavaScript** (`.js`) | By exported function groups or logical domains |
| **TypeScript** (`.ts`) | By exported function groups, classes, or type domains |

---

## Safety

- Original code is **commented out, never deleted** until you explicitly sign off
- Processes **one file at a time** in batch mode
- Discovers project structure from context — no hardcoded conventions
- Uses `[SPLIT]` marker comments so you can always find what was changed
