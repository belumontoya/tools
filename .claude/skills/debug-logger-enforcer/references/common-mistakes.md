# Common Mistakes

## Mistake 1: Using Console in Vue Components

```typescript
// ❌ WRONG - Direct console usage
<script setup lang="ts">
export default {
  setup() {
    console.log('Component mounted');
    console.warn('State issue:', state);
  }
}
</script>

// ✅ CORRECT
import { useDebugLogger } from '@/utils/debugLogger';

<script setup lang="ts">
const debugLogger = useDebugLogger();

export default {
  setup() {
    debugLogger.log('Component mounted');
    debugLogger.warn('State issue:', state);
  }
}
</script>
```

## Mistake 2: Importing Wrong Function

```typescript
// ❌ WRONG - Using simpleDebugLog in Vue
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

<script setup lang="ts">
export default {
  setup() {
    simpleDebugLog.log('In Vue component'); // Reactive flag might not work correctly here
  }
}
</script>

// ✅ CORRECT - Use useDebugLogger in Vue
import { useDebugLogger } from '@/utils/debugLogger';

<script setup lang="ts">
const debugLogger = useDebugLogger();

export default {
  setup() {
    debugLogger.log('In Vue component'); // Properly reactive
  }
}
</script>
```

## Mistake 3: Using Console in Utilities

```typescript
// ❌ WRONG - Direct console in utility
export function processData(data: any) {
  console.log('Processing:', data);
  return transform(data);
}

// ✅ CORRECT - Use simpleDebugLog in utilities
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export function processData(data: any) {
  simpleDebugLog.log('Processing:', data);
  return transform(data);
}
```

## Mistake 4: Forgetting to Import

```typescript
// ❌ WRONG - Using without importing
debugLogger.log('Missing import above');

// ✅ CORRECT - Always import first
import { useDebugLogger } from '@/utils/debugLogger';

const debugLogger = useDebugLogger();
debugLogger.log('Properly imported');
```

## Mistake 5: Temporary Console Without TODO

```typescript
// ❌ WRONG - Temporary but unclear
console.log('Debug timing:', timestamp);

// ✅ CORRECT - Clear about temporary status
// ⚠️ TEMPORARY - debugLogger not available in callback context
// TODO: Replace with proper logger after fixing race condition
console.log('Debug timing:', timestamp);
```

## Mistake 6: Abusing the Escape Hatch

```typescript
// ❌ WRONG - Using escape hatch as a shortcut
// ⚠️ TEMPORARY
console.log('Quick debug');

// ❌ WRONG - Multiple temporary logs littering the code
// ⚠️ TEMPORARY
console.log('State:', state);
// ⚠️ TEMPORARY
console.log('Props:', props);

// ✅ CORRECT - Only when genuinely stuck
// ⚠️ TEMPORARY - Callback executes outside Vue lifecycle
// TODO: Refactor to use proper async handling
console.log('Race condition debug:', data);
```

## Mistake 7: Logging in Loops Without Conditional

```typescript
// ❌ WRONG - Could spam the console
for (let i = 0; i < items.length; i++) {
  simpleDebugLog.log('Item:', items[i]);
}

// ✅ CORRECT - Conditional for expensive logging
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

if (simpleDebugLog.isEnabled()) {
  for (let i = 0; i < items.length; i++) {
    simpleDebugLog.log('Item:', items[i]);
  }
}

// OR - Just use the logger (it already checks internally)
for (let i = 0; i < items.length; i++) {
  simpleDebugLog.log('Item:', items[i]);
}
```

## Mistake 8: Console.table or Other Console Methods

```typescript
// ❌ WRONG - Other console methods also bypass debug control
console.table(data);
console.group('Category');
console.time('duration');

// ✅ CORRECT - Use the standard debug logger methods
simpleDebugLog.log('Data:', data); // simpleDebugLog handles formatting
debugLogger.log('Processing complete');
```
