---
name: debug-logger-enforcer
description: Use proactively when writing logging code. Enforces centralized debug logger functions instead of console statements. Supports custom debug loggers with global flag control and escape hatch for temporary debugging.
---

# 🔍 Debug Logger Enforcer

Ensures all debugging output uses a centralized debug logging system instead of raw `console` statements. This maintains consistency with a global debug mode flag and allows toggling all logs from one location.

## Core Rule

**Never use `console.log()`, `console.warn()`, `console.error()`, or `console.info()` directly.** Always use the provided debug functions.

## Why This Matters

- ✅ Respects a centralized debug flag (e.g., `window.DEBUG_MODE`, `import.meta.env.DEV`)
- ✅ Can enable/disable all logging with one toggle
- ✅ Prevents debug logs from appearing in production
- ✅ Maintains consistent logging patterns across the codebase
- ✅ Easier to search and maintain debugging code

## How to Adapt This Skill

**For your project, replace:**
- `window.DP3_DEBUG` → Your debug flag (e.g., `window.DEBUG`, `process.env.DEBUG`)
- `@/utils/simpleDebugLogger` → Your logger utility path
- `@/utils/debugLogger` → Your Vue/component logger path
- Function names → Match your logger API (keep the pattern!)

## Correct Patterns

### For TypeScript Files (Non-Vue)

Use `simpleDebugLog` from `@/utils/simpleDebugLogger`:

```typescript
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

// ✅ CORRECT
simpleDebugLog.log('Debug message:', data);
simpleDebugLog.warn('Warning:', issue);
simpleDebugLog.error('Error:', error);
simpleDebugLog.info('Info:', details);

// ❌ WRONG
console.log('Debug message:', data);
console.warn('Warning:', issue);
```

### For Vue Files & Composables

Use `useDebugLogger()` from `@/utils/debugLogger`:

```typescript
import { useDebugLogger } from '@/utils/debugLogger';

export default {
  setup() {
    const debugLogger = useDebugLogger();

    // ✅ CORRECT
    debugLogger.log('Component mounted');
    debugLogger.warn('Unexpected state:', state);
    debugLogger.error('Operation failed:', error);
    debugLogger.info('Processing:', item);

    // ❌ WRONG
    console.log('Component mounted');
  },
};
```

### With Conditional Output

Both functions check the debug flag automatically, so wrapping is optional but can be useful:

```typescript
// Simple check before logging
if (debugLogger.isEnabled.value) {
  debugLogger.log('Detailed debug info:', complexData);
}
```

## Escape Hatch: Temporary Console Logging

If you absolutely must use `console` because:

- Debug functions genuinely aren't available in a specific context
- You've tried multiple approaches and they haven't worked
- You need to debug a race condition or timing issue

**You may temporarily use `console` with these rules:**

1. **Add a TODO comment** with explanation
2. **Mark it explicitly as temporary**
3. **Note what needs fixing** after debugging
4. **Plan cleanup** before considering the task done

```typescript
// ⚠️ TEMPORARY - debugLogger not available in this execution context
// TODO: Replace with proper debugLogger after debugging is complete
// (Reason: Event fires before component mount, context not available)
console.log('Debugging timing issue:', timestamp);
```

**Before submitting**, the temporary console statement must be either:

- Replaced with a working debug logger call, OR
- Removed entirely if no longer needed, OR
- Clearly documented with a plan for cleanup

### When Escape Hatch Is NOT OK

- ❌ Lazy to import the debug function
- ❌ "It's just this one log"
- ❌ "I'll clean it up later"
- ❌ Unsure if debug logger works (try it first!)

See `references/common-mistakes.md` for patterns to avoid and `references/correct-patterns.md` for detailed examples.
