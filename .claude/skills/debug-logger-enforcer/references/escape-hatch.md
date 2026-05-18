# Escape Hatch: Temporary Console Logging

## What It Is

An **exception** to the "always use debug logger" rule. When you genuinely cannot use the debug logger in a specific context, you may temporarily use `console` with strict rules.

## When You CAN Use It

✅ **Legitimate contexts:**

- Code executes before component lifecycle (outside Vue setup)
- Callback fires in a context where debug functions aren't available
- Event listener in native JavaScript (not Vue-controlled)
- Timing/race condition debugging requiring immediate output
- You've tried 2+ approaches and they genuinely don't work

## When You CANNOT Use It

❌ **Never use escape hatch for:**

- "It's faster to just use console"
- "I'll clean it up later" (you won't)
- Unsure if debugLogger will work (try it first!)
- Lazy to set up the import
- One-off temporary debugging that gets forgotten
- Production-facing code

## Escape Hatch Rules

### Rule 1: Add Explanatory TODO Comment

```typescript
// ⚠️ TEMPORARY - [Specific reason why this context won't work]
// TODO: [Exactly what needs to be done to fix this]
console.log('Debug message');
```

### Rule 2: Be Specific About Why

**Good:**

```typescript
// ⚠️ TEMPORARY - useDebugLogger requires Vue component setup, but this callback fires in requestAnimationFrame
// TODO: Refactor to use Vue lifecycle hooks instead of RAF
console.log('Animation frame:', data);
```

**Bad:**

```typescript
// ⚠️ TEMPORARY
console.log('Debug');
```

### Rule 3: Cleanup Must Happen Before Done

Before you consider the task complete, the temporary console must be either:

1. **Replaced with proper logger:**

   ```typescript
   // ⚠️ TEMPORARY - useDebugLogger not available here
   // TODO: [Already addressed - moved to proper context]
   // debugLogger.log('Event fired:', data); // Replaced, ready to remove
   ```

2. **Removed entirely if no longer needed:**

   ```typescript
   // Removed - was temporary debugging for race condition
   ```

3. **Made permanent with explicit plan:**
   ```typescript
   // ⚠️ KNOWN LIMITATION - This context genuinely can't use debugLogger
   // See: docs/known-issues.md#native-event-logging
   // TODO: Revisit in v2.0 when we refactor event system
   console.log('Native event:', data);
   ```

## Example Escape Hatch Workflow

### Initial Code (Stuck)

```typescript
// Tried to use debugLogger but it doesn't work in this context
function setupWindowListener() {
  // ⚠️ TEMPORARY - window.onerror callback outside Vue context
  // TODO: Replace with proper error logging after refactoring error handling
  window.onerror = (message, source, lineno) => {
    console.error('Uncaught error:', { message, source, lineno });
  };
}
```

### Resolution Option 1: Replace with Proper Logger

```typescript
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

function setupWindowListener() {
  // Now using simpleDebugLog which works in non-Vue contexts
  window.onerror = (message, source, lineno) => {
    simpleDebugLog.error('Uncaught error:', { message, source, lineno });
  };
}
```

### Resolution Option 2: Refactor Context

```typescript
import { useDebugLogger } from '@/utils/debugLogger';

// Move into Vue component or composable context
export function useErrorHandler() {
  const debugLogger = useDebugLogger();

  onMounted(() => {
    const handleError = (message, source, lineno) => {
      debugLogger.error('Uncaught error:', { message, source, lineno });
    };

    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('error', handleError);
    };
  });
}
```

### Resolution Option 3: Accept Limitation

```typescript
// ⚠️ KNOWN LIMITATION - Native error handler runs outside Vue context
// This is a documented exception per docs/debug-logging-exceptions.md
// Revisit in next major version when error handling is refactored
window.onerror = (message, source, lineno) => {
  // Using console here is intentional - this can't use debugLogger
  console.error('[GLOBAL ERROR]', { message, source, lineno });

  // Send to error tracking service
  reportErrorToService({ message, source, lineno });
};
```

## Red Flags

If you find yourself with multiple temporary console statements, you might be solving the wrong problem:

```typescript
// ⚠️ RED FLAG - Multiple temporaries suggests architectural issue
// ⚠️ TEMPORARY
console.log('State:', state);
// ⚠️ TEMPORARY
console.log('Props:', props);
// ⚠️ TEMPORARY
console.log('Result:', result);
```

**Instead:** Step back and ask:

- Can I refactor this to use Vue lifecycle?
- Should this logic be in a service/composable?
- Am I debugging the right layer?

## Checking for Lingering Escape Hatch Usage

Before pushing code:

```bash
# Find all uses of temporary console with TODO markers
grep -r "⚠️ TEMPORARY" src/

# Find any plain console statements (should be none or only legitimate escape hatches)
grep -r "console\.\(log\|warn\|error\|info\)" src/ | grep -v "simpleDebugLog" | grep -v "useDebugLogger"
```

## Real-World Example

### Context: Browser DevTools Event

```typescript
// src/utils/devToolsListener.ts
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export function setupDevToolsListener() {
  // Native event listeners can use simpleDebugLog
  // (it doesn't require Vue context)
  const devToolsOpen = setInterval(() => {
    const isOpen = window.outerHeight - window.innerHeight > 100;

    if (isOpen) {
      simpleDebugLog.log('DevTools opened');
    }
  }, 1000);

  return () => clearInterval(devToolsOpen);
}
```

### Context: RAF Callback (Requires Workaround)

**Before:**

```typescript
// ⚠️ TEMPORARY - requestAnimationFrame callback, can't access Vue context
// TODO: Move animation logic into Vue component or use proper animation composable
console.log('Frame:', performance.now());
```

**After:**

```typescript
import { useDebugLogger } from '@/utils/debugLogger';

export function useAnimation() {
  const debugLogger = useDebugLogger();
  let rafId: number | null = null;

  const animate = () => {
    // Now we're in Vue context - can use debugLogger
    debugLogger.log('Frame:', performance.now());
    rafId = requestAnimationFrame(animate);
  };

  onMounted(() => {
    rafId = requestAnimationFrame(animate);
  });

  onUnmounted(() => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  });

  return { animate };
}
```

## Summary

| Scenario                 | Use                   | Reason                  |
| ------------------------ | --------------------- | ----------------------- |
| Vue component/composable | `useDebugLogger()`    | Proper reactive context |
| TS utility/service       | `simpleDebugLog`      | Non-Vue context         |
| Stuck after trying both  | Temporary console     | With TODO comment       |
| Before submitting        | ✓ Resolve or document | No lingering TODOs      |
