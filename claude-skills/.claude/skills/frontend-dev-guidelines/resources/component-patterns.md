# Component Patterns Guide

## Table of Contents

- [Core Principles](#core-principles)
- [Component Structure](#component-structure)
- [Script Setup Pattern](#script-setup-pattern)
- [Props & Emits](#props--emits)
- [State Management](#state-management)
- [Computed Properties](#computed-properties)
- [Lifecycle Hooks](#lifecycle-hooks)
- [Composables](#composables)
- [Lazy Loading](#lazy-loading)
- [Component Communication](#component-communication)
- [Best Practices](#best-practices)
- [Common Pitfalls](#common-pitfalls)

## Core Principles

### Vue 3 Composition API

- Always use `<script setup lang="ts">` for new components
- Leverage TypeScript for type safety
- Organize logic into composables for reusability
- Keep components focused and single-purpose

### Component Philosophy

- **Presentational vs Container**: Separate display logic from business logic
- **Props Down, Events Up**: Unidirectional data flow
- **Composition over Inheritance**: Use composables and slots
- **Progressive Enhancement**: Start simple, add complexity as needed

## Component Structure

### Standard Single-File Component Layout

```vue
<template>
  <!-- Template comes first -->
  <div class="beacon-component">
    <!-- Component markup -->
  </div>
</template>

<script setup lang="ts">
// 1. Imports
import { ref, computed, onMounted } from 'vue';
import { DtButton, DtCard } from '@dialpad/dialtone/vue3';
import { useDataStore } from '@store/data-store';
import type { FeatureData } from '@types/feature';

// 2. Props interface
interface Props {
  id: string;
  title?: string;
  variant?: 'primary' | 'secondary';
}

// 3. Emits interface
interface Emits {
  (e: 'update', value: FeatureData): void;
  (e: 'delete', id: string): void;
}

// 4. Props & Emits definitions
const props = withDefaults(defineProps<Props>(), {
  title: 'Default Title',
  variant: 'primary',
});

const emit = defineEmits<Emits>();

// 5. Composables
const dataStore = useDataStore();
const { formatDate } = useTimestampFormat();

// 6. Reactive state
const isLoading = ref(false);
const data = ref<FeatureData | null>(null);

// 7. Computed properties
const formattedTitle = computed(() => props.title.toUpperCase());

// 8. Methods
const loadData = async () => {
  isLoading.value = true;
  try {
    data.value = await dataStore.getFeatureData(props.id);
  } finally {
    isLoading.value = false;
  }
};

// 9. Lifecycle hooks
onMounted(() => {
  loadData();
});

// 10. Watchers (if needed)
watch(
  () => props.id,
  newId => {
    loadData();
  }
);
</script>

<style lang="less" scoped>
.beacon-component {
  padding: var(--dt-space-500);

  &__title {
    color: var(--dt-color-foreground-primary);
  }
}
</style>
```

## Script Setup Pattern

### Why Script Setup?

- **Cleaner syntax**: Less boilerplate than Options API
- **Better TypeScript**: Full type inference
- **Performance**: Compile-time optimizations
- **IDE support**: Better autocomplete and refactoring

### Basic Example

```vue
<script setup lang="ts">
import { ref } from 'vue';

// Everything declared is automatically exposed to template
const count = ref(0);
const increment = () => count.value++;
</script>

<template>
  <button @click="increment">Count: {{ count }}</button>
</template>
```

## Props & Emits

### Typed Props with Defaults

```typescript
interface Props {
  // Required prop
  id: string;

  // Optional with default
  title?: string;

  // Complex type
  data?: FeatureData;

  // Union type
  variant?: 'primary' | 'secondary' | 'danger';

  // Function prop
  onAction?: (id: string) => void;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Default Title',
  variant: 'primary',
  // Complex defaults use factory functions
  data: () => ({ name: '', value: 0 }),
});
```

### Typed Emits

```typescript
interface Emits {
  // Simple emit
  (e: 'click'): void;

  // With payload
  (e: 'update', value: string): void;

  // Multiple parameters
  (e: 'change', id: string, data: FeatureData): void;

  // Return value for validation
  (e: 'submit', form: FormData): boolean;
}

const emit = defineEmits<Emits>();

// Usage
emit('update', 'new value');
emit('change', props.id, newData);
```

### Brief JSDoc Comments

```typescript
interface Props {
  /** Unique identifier for the item */
  id: string;

  /** Display title (defaults to item name) */
  title?: string;

  /** Controls visibility animation */
  animated?: boolean;
}
```

## State Management

### Local State with Refs

```typescript
// Primitive values
const isOpen = ref(false);
const count = ref(0);
const name = ref('');

// Objects and arrays
const user = ref<User | null>(null);
const items = ref<Item[]>([]);

// Access in script
console.log(isOpen.value);

// Automatically unwrapped in template
// <div v-if="isOpen">...</div>
```

### Reactive Objects

```typescript
// For grouped related state
const state = reactive({
  isLoading: false,
  error: null as Error | null,
  data: null as FeatureData | null,
});

// Direct access (no .value needed)
state.isLoading = true;
```

### ShallowRef for Performance

```typescript
// For large objects that change wholesale
const largeData = shallowRef<LargeDataSet>({
  // ... thousands of items
});

// Only triggers reactivity on root reassignment
largeData.value = newDataSet; // ✅ Triggers update
largeData.value.items.push(item); // ❌ Won't trigger
```

## Computed Properties

### Basic Computed

```typescript
const fullName = computed(() => `${firstName.value} ${lastName.value}`);

// With type annotation
const itemCount = computed<number>(() => items.value.filter(item => item.active).length);
```

### Writable Computed

```typescript
const selectedId = computed({
  get: () => store.selectedId,
  set: (id: string) => store.setSelectedId(id),
});
```

### Complex Computed with Caching

```typescript
// Computed values are cached and only re-evaluate when dependencies change
const expensiveComputation = computed(() => {
  console.log('Computing...'); // Only runs when deps change
  return items.value
    .filter(item => item.active)
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 10);
});
```

## Lifecycle Hooks

### Common Hooks

```typescript
import { onMounted, onUnmounted, onBeforeMount, onBeforeUnmount, onUpdated, onActivated, onDeactivated } from 'vue';

// Component mounted
onMounted(() => {
  console.log('Component is mounted');
  loadData();
  setupEventListeners();
});

// Before unmount (cleanup)
onBeforeUnmount(() => {
  clearInterval(intervalId);
  removeEventListeners();
});

// After each update
onUpdated(() => {
  console.log('DOM updated');
});

// Keep-alive hooks
onActivated(() => {
  console.log('Component activated from cache');
});

onDeactivated(() => {
  console.log('Component deactivated to cache');
});
```

### Async Setup

```typescript
// Note: setup itself cannot be async
// Use async functions inside lifecycle hooks
onMounted(async () => {
  try {
    const data = await fetchData();
    state.value = data;
  } catch (error) {
    handleError(error);
  }
});
```

## Composables

### Creating a Composable

```typescript
// useCounter.ts
import { ref, computed } from 'vue';

export function useCounter(initial = 0) {
  const count = ref(initial);

  const double = computed(() => count.value * 2);

  const increment = () => count.value++;
  const decrement = () => count.value--;
  const reset = () => (count.value = initial);

  return {
    count,
    double,
    increment,
    decrement,
    reset,
  };
}
```

### Using Composables

```vue
<script setup lang="ts">
import { useCounter } from '@composables/useCounter';
import { useDataStore } from '@store/data-store';
import { useDebugLogger } from '@utils/debugLogger';

// Composables must be called at top level
const { count, increment } = useCounter(10);
const dataStore = useDataStore();
const debug = useDebugLogger('MyComponent');

// ❌ Wrong - conditional composable
if (someCondition) {
  const { data } = useData(); // Will cause errors
}

// ✅ Correct - always call, conditionally use
const { data } = useData();
if (someCondition) {
  // Use data here
}
</script>
```

## Lazy Loading

### Async Components

```typescript
import { defineAsyncComponent } from 'vue';

// Basic lazy loading
const HeavyComponent = defineAsyncComponent(() => import('./HeavyComponent.vue'));

// With loading and error states
const AsyncComponent = defineAsyncComponent({
  loader: () => import('./AsyncComponent.vue'),
  loadingComponent: LoadingSpinner,
  errorComponent: ErrorDisplay,
  delay: 200, // Show loading after 200ms
  timeout: 3000, // Show error after 3s
});
```

### Conditional Lazy Loading

```vue
<template>
  <div>
    <button @click="showChart = true">Show Chart</button>

    <!-- Only loads ChartComponent when needed -->
    <ChartComponent v-if="showChart" />
  </div>
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent } from 'vue';

const showChart = ref(false);

const ChartComponent = defineAsyncComponent(() => import('./ChartComponent.vue'));
</script>
```

## Component Communication

### Parent-Child Communication

```vue
<!-- Parent.vue -->
<template>
  <Child :title="parentTitle" :data="parentData" @update="handleUpdate" @delete="handleDelete" />
</template>

<script setup lang="ts">
const parentTitle = ref('Parent Title');
const parentData = ref({ id: 1, name: 'Item' });

const handleUpdate = (newData: Data) => {
  parentData.value = newData;
};

const handleDelete = (id: string) => {
  // Handle deletion
};
</script>
```

```vue
<!-- Child.vue -->
<template>
  <div>
    <h3>{{ title }}</h3>
    <button @click="updateData">Update</button>
    <button @click="emit('delete', data.id)">Delete</button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string;
  data: Data;
}

interface Emits {
  (e: 'update', data: Data): void;
  (e: 'delete', id: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const updateData = () => {
  const newData = { ...props.data, updated: true };
  emit('update', newData);
};
</script>
```

### Provide/Inject Pattern

```typescript
// Parent component
import { provide } from 'vue';

const userData = ref({ name: 'John', id: '123' });
provide('userData', userData);

// Deep child component
import { inject } from 'vue';

const userData = inject<Ref<UserData>>('userData');
if (userData) {
  console.log(userData.value.name);
}
```

### Event Bus (Use Sparingly)

```typescript
// eventBus.ts
import mitt from 'mitt';

export const eventBus = mitt();

// Component A
eventBus.emit('user-login', { userId: '123' });

// Component B
onMounted(() => {
  eventBus.on('user-login', data => {
    console.log('User logged in:', data);
  });
});

onUnmounted(() => {
  eventBus.off('user-login');
});
```

## Best Practices

### 1. Keep Components Small

- Single responsibility principle
- Extract complex logic to composables
- Break large components into smaller ones

### 2. Use TypeScript Properly

```typescript
// ✅ Good - Full type safety
interface Props {
  items: Item[];
  selectedId: string;
}

const props = defineProps<Props>();

// ❌ Bad - Using any
const props = defineProps<{
  items: any[];
  selectedId: any;
}>();
```

### 3. Optimize Re-renders

```vue
<!-- Use v-memo for expensive list items -->
<div v-for="item in items" :key="item.id" v-memo="[item.id, item.updated]">
  <ExpensiveComponent :item="item" />
</div>
```

### 4. Handle Loading States

```vue
<template>
  <div v-if="isLoading">
    <DtSkeleton />
    <!-- Not DtSpinner! -->
  </div>
  <div v-else-if="error">Error: {{ error.message }}</div>
  <div v-else>
    <!-- Content -->
  </div>
</template>
```

### 5. Clean Up Resources

```typescript
let intervalId: number;

onMounted(() => {
  intervalId = setInterval(updateData, 1000);
});

onUnmounted(() => {
  clearInterval(intervalId);
});
```

## Common Pitfalls

### 1. Mutating Props

```typescript
// ❌ Wrong - Never mutate props
props.title = 'New Title';

// ✅ Correct - Emit event to parent
emit('update:title', 'New Title');
```

### 2. Missing Keys in v-for

```vue
<!-- ❌ Wrong - No key -->
<div v-for="item in items">{{ item.name }}</div>

<!-- ✅ Correct - Unique key -->
<div v-for="item in items" :key="item.id">
  {{ item.name }}
</div>
```

### 3. Overusing Reactive

```typescript
// ❌ Wrong - Reactive for primitives
const count = reactive(0); // Won't work as expected

// ✅ Correct - Ref for primitives
const count = ref(0);

// ✅ Correct - Reactive for objects
const state = reactive({
  count: 0,
  name: '',
});
```

### 4. Memory Leaks

```typescript
// ❌ Wrong - No cleanup
onMounted(() => {
  window.addEventListener('resize', handleResize);
});

// ✅ Correct - Cleanup on unmount
onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
```

### 5. Incorrect Async Handling

```typescript
// ❌ Wrong - Not handling errors
onMounted(async () => {
  const data = await fetchData(); // Could throw
  state.value = data;
});

// ✅ Correct - Proper error handling
onMounted(async () => {
  try {
    isLoading.value = true;
    const data = await fetchData();
    state.value = data;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
});
```

## Component Examples

### Basic Component

```vue
<template>
  <DtCard class="beacon-user-card">
    <template #header>
      <h3>{{ user?.name }}</h3>
    </template>

    <DtStack gap="300">
      <p>Email: {{ user?.email }}</p>
      <p>Joined: {{ formattedDate }}</p>

      <DtButton @click="handleEdit" variant="primary" size="small"> Edit User </DtButton>
    </DtStack>
  </DtCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DtCard, DtButton, DtStack } from '@dialpad/dialtone/vue3';
import { useTimestampFormat } from '@composables/formatting/useTimestampFormat';
import type { User } from '@types/user';

interface Props {
  user: User;
}

interface Emits {
  (e: 'edit', user: User): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { formatDate } = useTimestampFormat();

const formattedDate = computed(() => formatDate(props.user.joinedAt));

const handleEdit = () => {
  emit('edit', props.user);
};
</script>

<style lang="less" scoped>
.beacon-user-card {
  margin: var(--dt-space-400);
}
</style>
```

### Async Data Component

```vue
<template>
  <div class="beacon-data-viewer">
    <div v-if="isLoading">
      <DtSkeleton />
    </div>

    <div v-else-if="error" class="beacon-error">
      <DtNotice kind="error">
        {{ error.message }}
      </DtNotice>
    </div>

    <div v-else>
      <DtStack gap="400">
        <h2>{{ data?.title }}</h2>
        <p>{{ data?.description }}</p>

        <DtButton @click="refresh"> Refresh </DtButton>
      </DtStack>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { DtSkeleton, DtNotice, DtButton, DtStack } from '@dialpad/dialtone/vue3';
import { useDataStore } from '@store/data-store';
import { useDebugLogger } from '@utils/debugLogger';
import type { FeatureData } from '@types/feature';

interface Props {
  id: string;
}

const props = defineProps<Props>();

const debug = useDebugLogger('DataViewer');
const dataStore = useDataStore();

const isLoading = ref(false);
const error = ref<Error | null>(null);
const data = ref<FeatureData | null>(null);

const loadData = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    data.value = await dataStore.getFeatureData(props.id);
    debug.log('Data loaded', { id: props.id });
  } catch (err) {
    error.value = err as Error;
    debug.error('Failed to load data', err);
  } finally {
    isLoading.value = false;
  }
};

const refresh = () => {
  loadData();
};

onMounted(() => {
  loadData();
});

// Watch for ID changes
watch(
  () => props.id,
  () => {
    loadData();
  }
);
</script>

<style lang="less" scoped>
.beacon-data-viewer {
  padding: var(--dt-space-500);
}

.beacon-error {
  margin: var(--dt-space-400) 0;
}
</style>
```

## Related Resources

- [Complete Examples](complete-examples.md) - Full component implementations
- [TypeScript Standards](typescript-standards.md) - Type safety guidelines
- [Performance Guide](performance.md) - Optimization techniques
- [Styling Guide](styling-guide.md) - Dialtone component styling
