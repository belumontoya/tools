# Documentation Templates

## Prototype Documentation Template

**File:** `docs/prototypes/[PrototypeName].md`

```markdown
[🏠 Docs Home](../README.md) → [📁 Prototypes](./INDEX.md) → **[Prototype Name]**

# [Prototype Name]

> **Brief one-sentence description of what this prototype does**

## 📍 Quick Links

**Related:**
- [Link to related prototypes]
- [Link to environment used]
- [Link to shared components]

---

## What This Prototype Does

[2-3 paragraphs explaining:
- What problem it solves
- What features it demonstrates
- What scenarios it covers]

## Environment Used

**[Environment Name]** (e.g., DP Admin, MeetingsApp, ReferenceApp)

[Explain why this environment was chosen and how it's configured]

## Components Reused

### From `src/shared/`
- **[ComponentName]** - [What it's used for]
- **[ComponentName]** - [What it's used for]

### From Environment
- **[ComponentName]** - [What it's used for]

## External Libraries

[If any external libraries are used beyond Vue/Dialtone]

**Library Name** - [Why it's needed, what it does]

## Technical Details

### File Structure
\`\`\`
src/prototypes/[name]/
├── [Name].vue           # Main prototype file
├── [Name].meta.js       # Settings configuration
├── state.js             # State management (if applicable)
├── components/          # Prototype-specific components
└── utils/               # Helper functions
\`\`\`

### State Management

[If prototype has state.js, explain:
- What state is managed
- Key reactive properties
- Important methods]

### Key Features

1. **[Feature Name]**
   - [What it does]
   - [How to use it]

2. **[Feature Name]**
   - [What it does]
   - [How to use it]

## Settings (.meta.js)

[List and explain settings if they exist]

**Available settings:**
- `[settingName]` - [What it controls]
- `[settingName]` - [What it controls]

## How to Use

1. **Navigate to:** [URL or route]
2. **Interact with:** [What to click/do]
3. **Expected behavior:** [What should happen]

## Design Decisions

[Any important technical or UX decisions made]

## Known Limitations

[Any known issues, limitations, or TODO items]

## Related Prototypes

- [Link to similar prototypes]
- [Link to prototypes this extends]

---

**Last Updated:** [Date]
**Status:** [Active/Archived/In Progress]
```

---

## Environment Documentation Update

**File:** `docs/environments/[environment-name].md`

**When updating, add sections like:**

```markdown
## Recent Changes

### [Date] - [Feature/Component Name]

**Changed files:**
- `src/environments/[env]/components/[Component].vue`

**What changed:**
- [Bullet list of changes]

**New props/slots:**
- `[propName]` - [Description]

**Usage example:**
\`\`\`vue
<EnvironmentComponent
  :newProp="value"
>
  <template #newSlot>
    <!-- content -->
  </template>
</EnvironmentComponent>
\`\`\`

**Affects prototypes:**
- [List prototypes that use this environment]
```

---

## Shared Component Documentation Update

**File:** `docs/shared/[category].md`

**When updating, modify sections:**

```markdown
### [Component Name]

**Props:**
```
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `[newProp]` | `[Type]` | `[Default]` | [What it does] |
```

**New Features (Added [Date]):**
- [Feature description]
- Usage: `<Component :newProp="value" />`

**Breaking Changes (If any):**
- ⚠️ [What changed and why]
- **Migration:** [How to update existing code]
```

---

## Minimal Wrapper Documentation

**For simple wrappers that don't need full docs:**

**File:** `docs/prototypes/[Name].md`

```markdown
# [Name]

> Test/example prototype for [Environment Name]

**Purpose:** Demonstrates [specific feature] using [Environment].

**Real work is in:** `src/environments/[env]/` (see [environment docs](../environments/[env].md))

**This file:** Just configuration example, see code for usage pattern.
```

---

## Quick Reference: When to Use Each Template

| Scenario | Template | Example |
|----------|----------|---------|
| Real prototype with features | Full Prototype Template | PowerDialer.vue |
| Simple environment wrapper | Minimal Wrapper | DirectMessagesInDPM.vue |
| Environment changes | Environment Update | MeetingsApp changes |
| Shared component changes | Component Update | GraphComponent props |
