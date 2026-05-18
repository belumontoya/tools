---
name: doc-sync-enforcer
description: Ensures documentation matches code when committing/pushing changes. Automatically creates or updates docs for prototypes, environments, and shared components.
---

# 📚 Documentation Sync Enforcer

Ensures all code changes have corresponding documentation updates before committing or pushing.

## Core Rule

**Before committing:** All prototype, environment, and shared component changes must have up-to-date documentation.

## Why This Matters

- ✅ Future developers understand what was changed and why
- ✅ AI assistants have context about prototypes and environments
- ✅ Designers can discover and reuse existing work
- ✅ Prevents "what does this do?" confusion
- ✅ Maintains project knowledge over time

## When This Activates

This skill auto-triggers when you:
- Say "commit" or "push" or "ready to commit"
- Ask to create a commit message
- Request git operations

## What It Checks

### 1. Prototype Changes
**Files:** `src/prototypes/**/*.vue`

**Smart detection:**
- **Real prototype** (>200 lines, complex logic) → Needs full documentation
- **Simple wrapper** (<100 lines, just config) → Minimal or skip

**Documentation location:** `docs/prototypes/[PrototypeName].md`

### 2. Environment Changes
**Files:** `src/environments/**/*.vue`

**When significant** (>50 lines changed):
- Update environment documentation
- Document new props, slots, or behavior
- Explain sidebar/navigation changes

**Documentation location:** `docs/environments/[environment-name].md`

### 3. Shared Component Changes
**Files:** `src/shared/**/*.vue`

**When props/API changed:**
- Update component documentation
- Document breaking changes
- Update usage examples

**Documentation location:** `docs/shared/[category].md`

## How It Works

### Step 1: Analyze Changes

When you're ready to commit, I will:

1. **Check staged/modified files**
   ```bash
   git diff --cached --name-only  # Staged
   git diff --name-only           # Modified
   ```

2. **Categorize changes:**
   - Prototypes: Which ones? Are they real or wrappers?
   - Environments: Which environments? How many lines changed?
   - Shared components: Which components? Breaking changes?

### Step 2: Smart Detection

**For prototypes:**
```javascript
if (file is src/prototypes/Foo.vue) {
  lineCount = count lines in file
  hasComplexLogic = check for computed, methods, imports

  if (lineCount > 200 OR hasComplexLogic) {
    action = "CREATE_FULL_DOCS"
  } else if (lineCount < 100 AND no complex logic) {
    action = "SKIP_OR_MINIMAL"  // Just a wrapper/example
  }
}
```

**For environments:**
```javascript
if (file is src/environments/MeetingsApp/**/*.vue) {
  linesChanged = additions + deletions
  filesModified = count files in environment

  if (linesChanged > 100 OR filesModified > 3) {
    action = "UPDATE_ENVIRONMENT_DOCS"
    // Update docs/environments/meetings-app.md
  }
}
```

**For shared components:**
```javascript
if (file is src/shared/SomeComponent.vue) {
  propsChanged = check if defineProps modified
  breaking = check if removing props or changing types

  if (propsChanged OR breaking) {
    action = "UPDATE_COMPONENT_DOCS"
  }
}
```

### Step 3: Read and Compare

For each documentation target:

1. **Check if docs exist:**
   - Prototype: `docs/prototypes/[Name].md`
   - Environment: `docs/environments/[name].md`
   - Shared: `docs/shared/[category].md`

2. **Read current documentation** (if exists)

3. **Read current code** (the actual file)

4. **Compare:**
   - Does documentation match current code?
   - Are new features documented?
   - Are changes explained?

### Step 4: Generate or Update Docs

**For new prototypes:**
- Use template from `resources/templates.md`
- Include: purpose, reused components, environment used, technical details

**For existing docs:**
- Read current docs
- Read current code
- Update outdated sections
- Add new features/changes
- Keep accurate information

**For environment changes:**
- Document new props or slots
- Explain sidebar/navigation changes
- Update component lists
- Add usage examples

### Step 5: Present Changes

Show you:
- ✅ What documentation was created
- ✅ What documentation was updated
- ℹ️ What was skipped and why

Ask if you want to:
- Review the documentation before committing
- Make changes
- Proceed with commit

## Detection Examples

### Example 1: Real Prototype (Needs Full Docs)

**File:** `src/prototypes/PowerDialer.vue` (2000+ lines)
- Complex campaign management
- Multiple tabs and views
- State management
- API integrations

**Action:** Create/update `docs/prototypes/PowerDialer.md`

### Example 2: Simple Wrapper (Skip)

**File:** `src/prototypes/DirectMessagesInDPM.vue` (68 lines)
```vue
<template>
  <MeetingsApp :leftSidebar="leftSidebar" />
</template>
```

**Action:** Skip - it's just a config example, real work is in environment

### Example 3: Environment Changes (Update Env Docs)

**Files:**
- `src/environments/MeetingsApp/components/sidebar/Chat.vue` (+387 lines)
- `src/environments/MeetingsApp/components/sidebar/Participants.vue` (+573 lines)
- `src/environments/MeetingsApp/components/sidebar/Ai.vue` (+282 lines)

**Total:** 1245 lines changed across 3 major components

**Action:** Update `docs/environments/meetings-app.md` to document new sidebar functionality

### Example 4: Shared Component (Update Component Docs)

**File:** `src/shared/GraphComponent.vue`
- Added new prop: `dataSource` (optional)
- Added new slot: `footer`
- Updated default behavior

**Action:** Update `docs/shared/graphs.md` to document new features

## Documentation Templates

See `resources/templates.md` for standard templates.

## Usage Flow

**Natural conversation:**

**You:** "Ready to commit these changes"

**Claude (me):**
1. ✅ Checks staged files
2. ✅ Detects: 3 environment files modified (1245 lines)
3. ✅ Detects: 1 small prototype added (68 lines - wrapper)
4. ✅ Reads: `docs/environments/meetings-app.md`
5. ✅ Reads: Modified environment files
6. ✅ Generates: Updated environment documentation
7. ✅ Shows you the changes
8. ✅ Asks: "Want to review before committing?"

**You:** "Looks good"

**Claude:**
1. ✅ Writes updated `docs/environments/meetings-app.md`
2. ✅ Stages documentation file
3. ✅ Creates commit with both code and docs

## Related Documentation

- **Templates:** `resources/templates.md` - Documentation templates
- **Detection Rules:** `resources/detection-rules.md` - How to detect what needs docs
- **Examples:** `resources/examples.md` - Real-world examples

## Integration with Other Skills

Works with:
- `prototype-reuse-enforcer` - Ensures checking before creating
- `houston-enforcer` - Ensures proper prototype creation
- `dialtone-patterns` - Provides documentation patterns

## Notes

- **Non-blocking:** Won't stop your commit, just reminds you
- **Smart:** Knows difference between real prototypes and wrappers
- **Context-aware:** Updates right docs (prototype vs environment vs shared)
- **Helpful:** Generates documentation for you, doesn't just complain
