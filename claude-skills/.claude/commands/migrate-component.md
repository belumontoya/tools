---
description: Migrate components to latest Vue 3 patterns and project conventions
argument-hint: "Component path to migrate - e.g., 'src/components/ui/OldButton.vue'"
---

## Parse Migration Target

Target Component: $ARGUMENTS

1. Read the component file
2. Analyze current patterns
3. Identify migration needs
4. Apply transformations

## Migration Analysis

### 1. Script Setup Migration

Check if component uses Options API or old Composition API:

#### Options API → Script Setup

```vue
<!-- Before: Options API -->
<script>
export default {
  name: 'MyComponent',
  props: {
    title: String,
    count: Number,
  },
  data() {
    return {
      isOpen: false,
      items: [],
    };
  },
  computed: {
    itemCount() {
      return this.items.length;
    },
  },
  methods: {
    toggle() {
      this.isOpen = !this.isOpen;
    },
  },
  mounted() {
    this.loadData();
  },
};
</script>

<!-- After: Script Setup -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

interface Props {
  title?: string;
  count?: number;
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
});

const isOpen = ref(false);
const items = ref<Item[]>([]);

const itemCount = computed(() => items.value.length);

function toggle() {
  isOpen.value = !isOpen.value;
}

onMounted(() => {
  loadData();
});
</script>
```

#### Old Composition API → Script Setup

```vue
<!-- Before: setup() function -->
<script lang="ts">
import { defineComponent, ref, computed } from 'vue';

export default defineComponent({
  props: {
    title: String,
  },
  setup(props, { emit }) {
    const count = ref(0);

    const increment = () => {
      count.value++;
      emit('update', count.value);
    };

    return {
      count,
      increment,
    };
  },
});
</script>

<!-- After: Script Setup -->
<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  title?: string;
}

interface Emits {
  update: [value: number];
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const count = ref(0);

function increment() {
  count.value++;
  emit('update', count.value);
}
</script>
```

### 2. TypeScript Improvements

Upgrade type safety:

#### Props TypeScript Migration

```typescript
// Before: Runtime props
const props = defineProps({
  user: Object,
  items: Array,
  config: {
    type: Object,
    default: () => ({}),
  },
});

// After: TypeScript interfaces
interface User {
  id: string;
  name: string;
  email: string;
}

interface Config {
  theme?: string;
  layout?: 'grid' | 'list';
}

interface Props {
  user?: User;
  items?: string[];
  config?: Config;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  config: () => ({}),
});
```

#### Remove `any` Types

```typescript
// Before: any type usage
function processData(data: any): any {
  return data.items;
}

// After: Proper types
interface DataPayload {
  items: Item[];
  total: number;
}

function processData(data: unknown): Item[] {
  if (isDataPayload(data)) {
    return data.items;
  }
  return [];
}

function isDataPayload(data: unknown): data is DataPayload {
  return typeof data === 'object' && data !== null && 'items' in data && Array.isArray((data as any).items);
}
```

### 3. Reactivity Pattern Updates

Modern reactivity patterns:

#### Refs vs Reactive

```typescript
// Before: Overuse of reactive
const state = reactive({
  count: 0,
  name: '',
  isOpen: false,
});

// After: Appropriate use of ref
const count = ref(0);
const name = ref('');
const isOpen = ref(false);

// Or for complex state, use a single reactive
const formData = reactive<FormData>({
  fields: {},
  errors: {},
  isSubmitting: false,
});
```

#### Computed Best Practices

```typescript
// Before: Method instead of computed
function getFilteredItems() {
  return items.value.filter(item => item.active);
}

// After: Computed for derived state
const filteredItems = computed(() => items.value.filter(item => item.active));

// With proper typing
const filteredItems = computed<Item[]>(() => items.value.filter(item => item.active));
```

### 4. Event Handling Migration

Update to typed emits:

```typescript
// Before: String event names
emit('click');
emit('update:modelValue', newValue);

// After: Typed emits
interface Emits {
  'click': [];
  'update:modelValue': [value: string];
  'error': [error: Error];
}

const emit = defineEmits<Emits>();

emit('click');
emit('update:modelValue', newValue);
emit('error', new Error('Failed'));
```

### 5. Lifecycle Hooks Migration

```typescript
// Before: Options API lifecycle
mounted() {
  this.init();
},
beforeDestroy() {
  this.cleanup();
}

// After: Composition API
onMounted(() => {
  init();
});

onUnmounted(() => {
  cleanup();
});

// Note: beforeDestroy → onBeforeUnmount
// Note: destroyed → onUnmounted
```

### 6. Template Improvements

#### v-model Updates

```vue
<!-- Before: v-model on custom component -->
<CustomInput v-model="value" />

<!-- After: Explicit modelValue -->
<CustomInput :model-value="value" @update:model-value="value = $event" />

<!-- Or with v-model:prop for clarity -->
<CustomInput v-model:value="inputValue" />
```

#### Slot API Updates

```vue
<!-- Before: Old slot syntax -->
<template slot="header">
  <h1>Title</h1>
</template>

<!-- After: v-slot syntax -->
<template #header>
  <h1>Title</h1>
</template>

<!-- With slot props -->
<template #item="{ item, index }">
  <div :key="item.id">{{ index }}: {{ item.name }}</div>
</template>
```

### 7. Style & Class Bindings

Modern style patterns:

```vue
<!-- Before: String concatenation -->
<div :class="'item ' + (isActive ? 'active' : '')"></div>
```

### 8. Composable Extraction

Move logic to composables:

```typescript
// Before: All logic in component
const items = ref<Item[]>([]);
const loading = ref(false);
const error = ref<Error | null>(null);

async function loadItems() {
  loading.value = true;
  try {
    const response = await api.getItems();
    items.value = response.data;
  } catch (err) {
    error.value = err as Error;
  } finally {
    loading.value = false;
  }
}

// After: Extract to composable
import { useItems } from '@/composables/useItems';

const { items, loading, error, loadItems } = useItems();
```

### 9. Project Convention Alignment

Ensure compliance with Beacon standards:

#### Naming Conventions

```typescript
// Component files: PascalCase.vue
// Composables: use{Feature}.ts
// Utils: camelCase.ts
// Constants: UPPER_SNAKE_CASE
// CSS classes: beacon-{feature} with dp3- prefix
```

#### Import Organization

```typescript
// Correct import order
import { ref, computed, onMounted } from 'vue';

import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';

import { useDataStore } from '@/store/data-store';
import { useTheme } from '@/composables/theme/useTheme';
import type { User } from '@/types';

import ChildComponent from './ChildComponent.vue';
```

### 10. Accessibility Improvements

Add missing accessibility features:

```vue
<!-- Before: Missing accessibility -->
<div @click="handleClick">
  Click me
</div>

<!-- After: Proper accessibility -->
<button
  type="button"
  :aria-label="buttonLabel"
  :aria-pressed="isActive"
  @click="handleClick"
  @keydown.enter.space="handleClick"
>
  Click me
</button>
```

## Migration Execution

### Step 1: Backup Original

Create a backup before migration:

```bash
cp {component}.vue {component}.vue.backup
```

### Step 2: Apply Transformations

Apply migrations in order:

1. Script setup conversion
2. TypeScript improvements
3. Template updates
4. Style migrations
5. Composable extraction

### Step 3: Update Imports

Fix import statements in other files:

```typescript
// Update any components importing this one
// Update test files
// Update story files
```

### Step 4: Test Component

Verify component still works:

```bash
# Run type check
pnpm type-check

# Run linter
pnpm lint

# Run tests
pnpm test {component}
```

## Migration Report

### 📊 Migration Summary

```markdown
## Component: {ComponentName}

### Migrations Applied:

✅ Script setup syntax
✅ TypeScript props/emits
✅ Reactivity patterns updated
✅ Event handling typed
✅ Lifecycle hooks migrated
✅ Template syntax modernized
✅ Accessibility improved
❌ Tests need updating

### Before/After Stats:

- Lines of code: 250 → 180 (-28%)
- TypeScript coverage: 60% → 100%
- Props typed: 2/5 → 5/5
- Accessibility score: 65 → 95
```

### 🔄 Code Changes

```diff
- <script>
- export default {
-   props: ['title'],
+ <script setup lang="ts">
+ interface Props {
+   title: string;
+ }
+ const props = defineProps<Props>();
```

### ⚠️ Breaking Changes

List any breaking changes:

1. Prop `onClose` renamed to `close` event
2. Slot `actions` renamed to `footer`
3. CSS class `.item` → `.beacon-item`

### 📝 Follow-up Tasks

1. **Update Tests**: Modify test file for new structure
2. **Update Stories**: Update Storybook stories
3. **Update Docs**: Document API changes
4. **Parent Components**: Update components using this one
5. **Performance Test**: Verify no regressions

### 💡 Additional Recommendations

1. **Extract Composable**: Complex logic could move to `use{Feature}.ts`
2. **Add Tests**: Missing test coverage for edge cases
3. **Performance**: Consider memoization for expensive computed
4. **Accessibility**: Add keyboard shortcuts

## Validation Checklist

After migration, verify:

- [ ] Component renders correctly
- [ ] Props work as expected
- [ ] Events emit properly
- [ ] Styles apply correctly
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] Tests pass
- [ ] Accessibility maintained
- [ ] Performance unchanged
- [ ] No console errors

## Important Notes

- Always backup before migrating
- Test thoroughly after migration
- Update related components
- Document breaking changes
- Consider gradual migration for large components
- Keep git commits atomic
- Update component tests
