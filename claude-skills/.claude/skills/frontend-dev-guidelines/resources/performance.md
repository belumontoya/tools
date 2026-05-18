# Performance Optimization

Patterns for optimizing Vue 3 component performance, leveraging IndexedDB caching, and preventing memory leaks in the Beacon application.

---

## Computed Properties for Expensive Computations

### The Vue Way: Computed Properties

```typescript
import { computed, ref } from 'vue';

export default defineComponent({
  props: {
    items: Array as PropType<Item[]>,
    searchTerm: String,
  },
  setup(props) {
    // ❌ AVOID - Runs on every render
    const getFilteredItems = () => {
      return props.items
        .filter(item => item.name.includes(props.searchTerm))
        .sort((a, b) => a.name.localeCompare(b.name));
    };

    // ✅ CORRECT - Computed property, cached and reactive
    const filteredItems = computed(() => {
      if (!props.items || !props.searchTerm) return props.items;

      const search = props.searchTerm.toLowerCase();
      return props.items
        .filter(item => item.name.toLowerCase().includes(search))
        .sort((a, b) => a.name.localeCompare(b.name));
    });

    return { filteredItems };
  },
});
```

**When to use computed:**

- Filtering/sorting arrays
- Complex calculations
- Transforming data structures
- Deriving state from props or reactive data

**Vue automatically handles:**

- Caching results
- Only recomputing when dependencies change
- Tracking dependencies

---

## IndexedDB Cache-First Performance

### <1ms Response Times

```typescript
import { cache } from '@/services/cacheService';
import { useDataStore } from '@store/data-store';

export function useHighPerformanceData() {
  const dataStore = useDataStore();
  const debug = useDebugLogger('Performance');

  const getConversationData = async (conversationId: string) => {
    debug.time('data-load');

    // 1. In-memory cache check (<1ms)
    const cached = dataStore.conversations[conversationId];
    if (cached && Date.now() - cached.loadedAt < CACHE_TTL) {
      debug.log('Memory cache hit');
      debug.timeEnd('data-load'); // ~0-1ms
      return cached.data;
    }

    // 2. IndexedDB check (<20ms)
    const data = await cache.conversationIndex.where('conversation_id').equals(conversationId).toArray();

    // 3. Update memory cache for next access
    dataStore.conversations[conversationId] = {
      data,
      loadedAt: Date.now(),
    };

    debug.timeEnd('data-load'); // ~10-20ms
    return data;
  };

  return { getConversationData };
}
```

---

## Component Optimization

### Lazy Loading with defineAsyncComponent

```typescript
import { defineAsyncComponent, ref } from 'vue';

// ❌ AVOID - Load heavy component immediately
import HeavyEditor from './HeavyEditor.vue';

// ✅ CORRECT - Lazy load when needed
const HeavyEditor = defineAsyncComponent(() => import('./HeavyEditor.vue'));

// With loading state
const HeavyEditorWithLoader = defineAsyncComponent({
  loader: () => import('./HeavyEditor.vue'),
  loadingComponent: DtSkeleton,
  errorComponent: ErrorDisplay,
  delay: 200, // Show loader after 200ms
  timeout: 10000, // Timeout after 10s
});
```

### Conditional Rendering Optimization

```vue
<template>
  <!-- ❌ AVOID - v-show keeps component in DOM -->
  <ExpensiveComponent v-show="isVisible" />

  <!-- ✅ CORRECT - v-if removes from DOM when not needed -->
  <ExpensiveComponent v-if="isVisible" />

  <!-- ✅ BETTER - Lazy load + conditional -->
  <component v-if="showEditor" :is="HeavyEditor" />
</template>
```

---

## Virtual Scrolling for Large Lists

### Using DtScroller

```vue
<template>
  <!-- ✅ Virtual scrolling for 1000+ items -->
  <DtScroller v-if="items.length > 1000" :items="items" :item-height="80" :height="600" v-slot="{ item }">
    <MessageItem :item="item" />
  </DtScroller>

  <!-- Regular rendering for small lists -->
  <template v-else>
    <MessageItem v-for="item in items" :key="item.id" :item="item" />
  </template>
</template>

<script setup lang="ts">
import { DtScroller } from '@dialpad/dialtone/vue3';

// Performance: Only renders visible items
// Handles 10,000+ items smoothly
</script>
```

---

## Debounced Operations

### Search Debouncing

```typescript
import { ref, watch } from 'vue';

export function useDebounce<T>(value: Ref<T>, delay: number = 300) {
  const debouncedValue = ref<T>(value.value);
  let timeout: NodeJS.Timeout;

  watch(value, newVal => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      debouncedValue.value = newVal;
    }, delay);
  });

  onUnmounted(() => {
    clearTimeout(timeout);
  });

  return debouncedValue;
}

// Usage in component
const searchTerm = ref('');
const debouncedSearch = useDebounce(searchTerm, 300);

// Only query when debounced value changes
watch(debouncedSearch, async term => {
  if (term) {
    const results = await searchMessages(term);
    searchResults.value = results;
  }
});
```

**Optimal Debounce Timing:**

- **300-500ms**: Search/filtering
- **1000ms**: Auto-save
- **100-200ms**: Real-time validation
- **0ms**: Cache-first operations (no debounce needed!)

---

## Memory Leak Prevention

### Cleanup in onUnmounted

```typescript
import { onMounted, onUnmounted, ref } from 'vue';

export default defineComponent({
  setup() {
    let intervalId: NodeJS.Timeout;
    let channel: BroadcastChannel;

    onMounted(() => {
      // ✅ Setup interval
      intervalId = setInterval(() => {
        console.log('Tick');
      }, 1000);

      // ✅ Setup broadcast channel
      channel = new BroadcastChannel('beacon-sync');
      channel.addEventListener('message', handleMessage);
    });

    onUnmounted(() => {
      // ✅ CRITICAL - Clean up!
      clearInterval(intervalId);
      channel.removeEventListener('message', handleMessage);
      channel.close();
    });

    return {};
  },
});
```

### Event Listener Cleanup

```typescript
import { onMounted, onUnmounted } from 'vue';

export function useWindowResize() {
  const width = ref(window.innerWidth);
  const height = ref(window.innerHeight);

  const handleResize = () => {
    width.value = window.innerWidth;
    height.value = window.innerHeight;
  };

  onMounted(() => {
    window.addEventListener('resize', handleResize);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize); // Cleanup!
  });

  return { width, height };
}
```

---

## Reactive Data Optimization

### Shallowing Large Objects

```typescript
import { shallowRef, triggerRef } from 'vue';

// ❌ AVOID - Deep reactivity on large objects
const largeDataset = ref(massiveArray); // Tracks every nested property

// ✅ CORRECT - Shallow reactivity for performance
const largeDataset = shallowRef(massiveArray);

// Manually trigger updates when needed
const updateDataset = newData => {
  largeDataset.value = newData;
  triggerRef(largeDataset);
};
```

### Freezing Static Data

```typescript
// ✅ Freeze data that never changes
const STATIC_CONFIG = Object.freeze({
  apiUrl: 'https://api.beacon.com',
  features: ['chat', 'calls', 'video'],
  limits: {
    maxFileSize: 10485760,
    maxMessages: 1000,
  },
});

// Vue won't make this reactive
const config = ref(STATIC_CONFIG);
```

---

## Batch Operations

### Batch IndexedDB Updates

```typescript
export function useBatchOperations() {
  const batchUpdate = async (updates: MessageUpdate[]) => {
    // ✅ Single transaction for multiple updates
    await cache.transaction('rw', cache.messages, cache.conversationIndex, async () => {
      // Batch all updates in one transaction
      await Promise.all(updates.map(update => cache.messages.update(update.id, update.data)));
    });

    // Single state update
    dataStore.batchUpdateMessages(updates);
  };

  return { batchUpdate };
}
```

---

## List Rendering Optimization

### Key Prop Usage

```vue
<template>
  <!-- ✅ CORRECT - Stable unique keys -->
  <MessageItem v-for="item in items" :key="item.id" :item="item" />

  <!-- ❌ AVOID - Index as key (unstable if list changes) -->
  <MessageItem v-for="(item, index) in items" :key="index" :item="item" />
</template>
```

### Track-By for v-for

```vue
<template>
  <!-- ✅ Optimize with track-by -->
  <TransitionGroup name="list">
    <MessageItem v-for="item in items" :key="`${item.id}-${item.updatedAt}`" :item="item" />
  </TransitionGroup>
</template>
```

---

## Watchers Optimization

### Immediate vs Lazy Watchers

```typescript
// ❌ AVOID - Unnecessary immediate execution
watch(
  searchTerm,
  async term => {
    results.value = await search(term);
  },
  { immediate: true }
); // Runs even with empty initial value

// ✅ CORRECT - Only when needed
watch(searchTerm, async term => {
  if (term && term.length > 2) {
    results.value = await search(term);
  }
});
```

### Deep Watching Performance

```typescript
// ❌ AVOID - Deep watching large objects
watch(largeObject, handler, { deep: true }); // Expensive!

// ✅ CORRECT - Watch specific properties
watch(() => largeObject.value.specificProp, handler);

// ✅ OR use multiple specific watchers
watchEffect(() => {
  console.log(largeObject.value.field1);
  console.log(largeObject.value.field2);
});
```

---

## Lazy Loading Routes

### Vue Router Code Splitting

```typescript
// router/index.ts
const routes = [
  {
    path: '/dashboard',
    component: () => import('@/views/DashboardView.vue'), // Lazy loaded
  },
  {
    path: '/settings',
    component: () => import('@/views/SettingsView.vue'), // Lazy loaded
  },
  {
    path: '/workbench/:section?',
    component: () =>
      import(
        /* webpackChunkName: "workbench" */
        '@/views/WorkbenchView.vue'
      ),
  },
];
```

---

## Beacon-Specific Optimizations

### Cache-First Message Loading

```typescript
// Load from cache immediately, update if needed
const loadMessages = async (conversationId: string) => {
  // 1. Show cached data immediately
  const cached = await cache.messages.where('conversation_id').equals(conversationId).toArray();

  messages.value = cached; // Instant display

  // 2. Check for updates in background
  if (shouldCheckForUpdates()) {
    const updates = await checkRemoteUpdates(conversationId);
    if (updates.length > 0) {
      await applyUpdates(updates);
    }
  }
};
```

### Conversation Index Performance

```typescript
// Use indexes for fast queries
await cache.conversationIndex
  .where('conversation_id')
  .equals(conversationId)
  .and(item => item.timestamp > since)
  .limit(50)
  .toArray();

// Compound index queries
await cache.conversationIndex.where('[conversation_id+content_type]').equals([conversationId, 'message']).toArray();
```

---

## Performance Monitoring

### Custom Performance Marks

```typescript
export function usePerformanceMonitor(operation: string) {
  const start = () => {
    performance.mark(`${operation}-start`);
  };

  const end = () => {
    performance.mark(`${operation}-end`);
    performance.measure(operation, `${operation}-start`, `${operation}-end`);

    const measure = performance.getEntriesByName(operation)[0];
    console.log(`${operation}: ${measure.duration.toFixed(2)}ms`);

    // Clean up
    performance.clearMarks(`${operation}-start`);
    performance.clearMarks(`${operation}-end`);
    performance.clearMeasures(operation);
  };

  return { start, end };
}

// Usage
const perf = usePerformanceMonitor('conversation-load');
perf.start();
await loadConversation();
perf.end(); // Logs: "conversation-load: 15.23ms"
```

---

## Summary

**Performance Checklist:**

- ✅ `computed` for expensive computations
- ✅ IndexedDB cache-first strategy (<1ms response)
- ✅ `defineAsyncComponent` for code splitting
- ✅ Virtual scrolling for 1000+ items
- ✅ Debounce search/filter (300-500ms)
- ✅ Cleanup in `onUnmounted`
- ✅ `shallowRef` for large objects
- ✅ Batch IndexedDB operations
- ✅ Stable keys in v-for
- ✅ Lazy load routes
- ✅ Monitor with performance marks

**Beacon Performance Targets:**

- Cache hit rate: >90%
- Response time: <1ms (cached), <20ms (IndexedDB)
- Initial page load: <2s
- Cross-tab sync: <100ms
- Virtual scroll: 10,000+ items smooth

**See Also:**

- [component-patterns.md](component-patterns.md) - Component optimization patterns
- [data-fetching.md](data-fetching.md) - IndexedDB optimization
- [complete-examples.md](complete-examples.md) - Performance patterns in context
