# Environment Reusability Enforcer - Quick Reference

## What This Skill Does

Automatically catches and prevents the exact issue we just fixed: **environment components importing prototype-specific state**.

## When It Auto-Triggers

The skill will automatically activate when:

### 1. **File Triggers** (Most Important)
Editing any file in:
- `src/environments/**/*.vue`
- `src/environments/**/*.js`

AND the file contains:
- `from '@/prototypes/`
- `from "@/prototypes/`
- `import ... state`

### 2. **Keyword Triggers**
When you say:
- "modify environment"
- "update environment"
- "add to environment"
- "environment component"
- "sidebar component"

## What It Checks For

### ❌ Violation 1: Direct Import from Prototype
```vue
<script setup>
import { state } from '@/prototypes/someprototype/state'  // ❌ CAUGHT
</script>
```

### ❌ Violation 2: Direct State Mutation
```vue
<script setup>
const toggleSomething = () => {
  state.value = !state.value  // ❌ CAUGHT
}
</script>
```

### ❌ Violation 3: Direct State Access
```vue
<script setup>
const items = computed(() => state.items)  // ❌ CAUGHT
</script>
```

## How to Use

### Manual Activation
If you want to explicitly check a file:
```
"Check if this environment component follows reusability rules"
```

### During Development
The skill will automatically remind you when it detects violations in environment files you're editing.

## Example Usage

**Scenario:** You're adding a new feature to MeetingsApp sidebar

**Before (Would trigger skill):**
```vue
<!-- src/environments/MeetingsApp/components/sidebar/NewFeature.vue -->
<script setup>
import { state } from '@/prototypes/myprototype/state'  // Skill triggers!
</script>
```

**Skill Response:**
```
⚠️ Environment Reusability Violation Detected!

File: src/environments/MeetingsApp/components/sidebar/NewFeature.vue
Issue: Importing from @/prototypes/myprototype/state

This breaks environment reusability. Other prototypes won't be able to use this component.

Fix:
1. Remove the import
2. Add props to accept data
3. Pass data from prototype → environment → component
4. Emit events for state changes

Would you like me to help fix this automatically?
```

## Testing the Skill

To verify it works, try:

```
"I want to modify src/environments/MeetingsApp/components/sidebar/Ai.vue
and import state from a prototype"
```

The skill should immediately activate and warn you!

## Related Skills

This skill works together with:
- **prototype-reuse-enforcer** - Ensures checking before creating
- **doc-sync-enforcer** - Documents environment changes
- **dialtone-patterns** - Provides proper Vue patterns

## Benefits

✅ **Prevents breaking changes** before they're committed
✅ **Educational** - Teaches proper architecture patterns
✅ **Auto-fix support** - Can help convert violations to proper patterns
✅ **Context-aware** - Understands your specific codebase
✅ **Non-blocking** - Suggests fixes but doesn't prevent work

## Configuration

Configured in: `.claude/skills/skill-rules.json`

Priority: **CRITICAL** - Highest priority, always triggers

Type: **Guardrail** - Prevents architectural violations

## Success Metrics

After activating this skill, you should see:
- ✅ Zero imports from `@/prototypes/` in `src/environments/`
- ✅ All environment components use props
- ✅ All state changes use events
- ✅ Environments remain reusable across prototypes
