---
name: component-dependency-enforcer
description: Prevents shared/reusable components from importing feature-specific state. Enforces proper data flow via props/events.
---

# 🛡️ Component Dependency Enforcer

Ensures shared components remain reusable by preventing hardcoded imports from feature-specific code.

## Core Rule

**Shared components MUST NOT import from feature-specific modules**

Example patterns to avoid:
- `import { state } from '@/features/[specific-feature]/state'`
- `import { store } from '@/modules/[specific-module]/store'`
- Direct coupling to any feature-specific implementation

## Why This Matters

❌ **BREAKING - Shared component coupled to feature:**
```vue
<!-- src/components/shared/Sidebar.vue -->
<script setup>
import { state } from '@/features/messaging/state'  // ❌ WRONG
</script>
```

✅ **CORRECT - Shared component accepts data as props:**
```vue
<!-- src/components/shared/Sidebar.vue -->
<script setup>
const props = defineProps({
  messages: Array,  // ✅ RIGHT
  isEnabled: Boolean
})
</script>
```

## What This Skill Checks

### 1. Shared Component Imports
**Checks:** Files in your shared/reusable component directories

**Forbidden patterns:**
- `import ... from '@/features/[name]/state'`
- `import ... from '@/modules/[name]/store'`
- Direct state access from specific features

### 2. Proper Data Flow Architecture

**Correct pattern:**
```
Feature Component (ProductList.vue)
  ↓ Props: filters, sortBy, items
  ↓ Events: @update, @select
Shared Component (DataTable.vue)
  ↓ Receives props
  ↓ Emits events
✓ Reusable across features
```

## When This Activates

Auto-triggers when:
- Modifying shared/reusable components
- Keywords: "modify shared", "update reusable", "add to common"
- Detecting imports from feature-specific paths

## How to Adapt This Skill

**Update for your project structure:**
1. Replace `src/environments/` with your shared component path (e.g., `src/components/shared/`, `src/common/`, `lib/`)
2. Replace `@/prototypes/` with your feature paths (e.g., `@/features/`, `@/modules/`, `@/pages/`)
3. Adjust import patterns to match your aliases

## Detection Rules

### Rule 1: No Feature Imports in Shared Components
```javascript
// Adapt these paths to your project structure
if (file.path.includes('{SHARED_COMPONENT_PATH}')) {  // e.g., 'src/components/shared/', 'lib/common/'
  const imports = findImports(file)
  const badImports = imports.filter(imp =>
    imp.includes('{FEATURE_PATH}') &&  // e.g., '@/features/', '@/modules/'
    !imp.includes('// OK:')  // Allow exceptions with comment
  )

  if (badImports.length > 0) {
    violation = "SHARED_IMPORTS_FEATURE"
  }
}
```

### Rule 2: Shared Components Must Use Props
```javascript
if (file.path.includes('{SHARED_COMPONENT_PATH}')) {
  if (hasDirectStateAccess(file)) {
    violation = "SHARED_DIRECT_STATE_ACCESS"
  }

  if (!hasPropsDefinition(file) && hasDataAccess(file)) {
    suggestion = "ADD_PROPS_FOR_DATA"
  }
}
```

### Rule 3: State Changes Must Emit Events
```javascript
if (file.path.includes('{SHARED_COMPONENT_PATH}')) {
  const stateMutations = findStateMutations(file)

  if (stateMutations.length > 0) {
    violation = "SHARED_MUTATES_STATE"
    suggestion = "EMIT_EVENTS_INSTEAD"
  }
}
```

## How to Fix Violations

### Violation 1: Import from Specific Prototype

**Problem:**
```vue
<!-- src/environments/MeetingsApp/components/navs/LeftNav.vue -->
<script setup>
import { state } from '@/prototypes/directmessagesindpm/state'

const aiButtonLabel = computed(() => {
  return state.aiEnabled ? 'Ai on' : 'Ai'
})
</script>
```

**Fix:**
```vue
<!-- Step 1: Accept prop in component -->
<script setup>
const props = defineProps({
  aiEnabled: {
    type: Boolean,
    default: false
  }
})

const aiButtonLabel = computed(() => {
  return props.aiEnabled ? 'Ai on' : 'Ai'
})
</script>

<!-- Step 2: Pass prop from parent (BottomBar.vue) -->
<LeftNav :ai-enabled="props.aiEnabled" />

<!-- Step 3: Pass prop from MeetingsApp.vue -->
<BottomBar :ai-enabled="aiEnabled" />

<!-- Step 4: Pass from prototype -->
<MeetingsApp :ai-enabled="state.aiEnabled" />
```

### Violation 2: Direct State Mutation

**Problem:**
```vue
<!-- src/environments/MeetingsApp/components/sidebar/Ai.vue -->
<script setup>
import { state } from '@/prototypes/directmessagesindpm/state'

const toggleAi = () => {
  state.aiEnabled = !state.aiEnabled  // ❌ Direct mutation
}
</script>
```

**Fix:**
```vue
<!-- Step 1: Emit event instead -->
<script setup>
const emit = defineEmits(['toggleAi'])

const props = defineProps({
  aiEnabled: Boolean
})

const toggleAi = () => {
  emit('toggleAi')  // ✅ Emit event
}
</script>

<!-- Step 2: Handle event in prototype -->
<MeetingsApp @toggleAi="handleToggleAi" />

<script setup>
const handleToggleAi = () => {
  state.aiEnabled = !state.aiEnabled  // Prototype manages state
}
</script>
```

### Violation 3: Reading Array/Object State

**Problem:**
```vue
<!-- src/environments/MeetingsApp/components/sidebar/Participants.vue -->
<script setup>
import { state } from '@/prototypes/directmessagesindpm/state'

const participants = computed(() => state.participants)
</script>

<template>
  <div v-for="p in participants" :key="p.id">
    {{ p.name }}
  </div>
</template>
```

**Fix:**
```vue
<!-- Step 1: Accept as prop -->
<script setup>
const props = defineProps({
  participants: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div v-for="p in props.participants" :key="p.id">
    {{ p.name }}
  </div>
</template>

<!-- Step 2: Pass from prototype -->
<MeetingsApp :participants="state.participants" />
```

## Common Scenarios

### Scenario 1: Adding New Feature to Environment

**❌ Wrong approach:**
```vue
<!-- I need participant data in my new sidebar component -->
<script setup>
import { state } from '@/prototypes/directmessagesindpm/state'
// Use state.participants
</script>
```

**✅ Right approach:**
1. Add prop to MeetingsApp.vue
2. Pass prop through component chain
3. Accept prop in your component
4. Prototype passes its state as props

### Scenario 2: Environment Component Needs to Update State

**❌ Wrong approach:**
```vue
<script setup>
import { state } from '@/prototypes/somewhere/state'

const doSomething = () => {
  state.value = newValue  // Direct mutation
}
</script>
```

**✅ Right approach:**
```vue
<script setup>
const emit = defineEmits(['updateValue'])

const doSomething = () => {
  emit('updateValue', newValue)  // Emit event
}
</script>

<!-- Prototype handles the event -->
<MeetingsApp @updateValue="value => state.value = value" />
```

## Quick Reference

| ❌ Don't | ✅ Do |
|---------|------|
| `import { state } from '@/prototypes/foo/state'` | `const props = defineProps({ data: Array })` |
| `state.value = x` | `emit('update', x)` |
| `computed(() => state.items)` | `computed(() => props.items)` |
| Environment knows about prototype | Prototype passes data to environment |

## Integration with Other Skills

Works with:
- **code-reuse-enforcer** - Ensures checking before modifying
- **dialtone-patterns** - Provides proper component patterns (if using Dialtone)
- **doc-sync-enforcer** - Documents shared component API changes

## Related Documentation

**Adapt these paths to your project:**
- Component guidelines → Your shared component documentation
- Architecture docs → Your project's data flow documentation
- Code standards → Your team's coding standards

## Auto-Fix Support

This skill can help auto-fix violations by:
1. Detecting the import statement
2. Finding all usages of the imported state
3. Converting to props/events
4. Updating parent components to pass data
5. Showing you the changes before applying

## Notes

- **Critical Priority:** This prevents breaking changes that make shared components unusable across features
- **Non-blocking:** Suggests fixes but doesn't prevent commits
- **Educational:** Explains WHY this matters and HOW to fix
- **Context-aware:** Provides exact code changes needed
- **Framework-agnostic:** Core principle applies to React, Vue, Angular, Svelte, etc.
