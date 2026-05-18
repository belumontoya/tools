---
name: frontend-dev-guidelines
description: Frontend development guidelines for Vue 3/TypeScript applications. Modern patterns including cache-first IndexedDB data access, lazy loading with defineAsyncComponent, proper file organization with hybrid structure, Dialtone component styling, Vue Router, performance optimization using reactive composables, and TypeScript best practices. Use when creating components, views, features, working with data layers, styling, routing, or working with frontend code.
---

# Frontend Development Guidelines

## Purpose

Comprehensive guide for modern Vue 3 development, emphasizing cache-first data patterns, lazy loading, proper file organization, and performance optimization using Dialtone components and TypeScript.

## When to Use This Skill

- Creating new components or views
- Building new features
- Working with IndexedDB or data in `/src/data/`
- Creating or using composables in `/src/composables/`
- Working with data sync adapters in `/src/adapters/`
- Setting up routing with Vue Router
- Styling components with Dialtone
- Performance optimization
- Organizing frontend code
- TypeScript best practices
- Refactoring existing code

---

## Quick Start

### New Component Checklist

Creating a component? Follow this checklist:

- [ ] Use `<script setup lang="ts">` with TypeScript
- [ ] Define props interface with `defineProps<Props>()`
- [ ] Define emits with `defineEmits<Emits>()` if needed
- [ ] Lazy load if heavy: `defineAsyncComponent(() => import())`
- [ ] Use composables from `@/composables/` or `@composables/` for shared logic
- [ ] Import Dialtone components from `@dialpad/dialtone/vue3`
- [ ] Import icons from `@dialpad/dialtone-icons/vue3`
- [ ] Use import aliases: `@/`, `@components/`, `@composables/`, etc.
- [ ] Styles: Use Dialtone utilities, custom classes with `{your-project-}` prefix
- [ ] Follow hybrid organization (features/, ui/, layout/)
- [ ] Add brief JSDoc comments for complex props
- [ ] Use reactive/computed for derived state
- [ ] Handle loading states with v-if/v-else (use DtSkeleton, NOT DtSpinner)
- [ ] Emit typed events for parent communication

### Organization-Specific Checklists

#### New Feature (components/features/)

- [ ] Create `/src/components/features/{feature-name}/` directory
- [ ] For complex features, create subdirectories inside the feature:
  - [ ] `components/` - Internal feature components
  - [ ] `composables/` - Feature-specific composables
  - [ ] `utils/` - Feature-specific utilities
  - [ ] `types/` - Feature-specific TypeScript interfaces
  - [ ] `assets/` - Feature-specific assets (if needed)
- [ ] For shared logic, create composables in `/src/composables/`
- [ ] Set up TypeScript types (feature-specific in feature folder, shared in `/src/types/`)
- [ ] Add to router in `/src/router/index.ts` if new route
- [ ] Use Pinia store if shared state needed
- [ ] Implement data sync with `dataSyncAdapter` if persisting
- [ ] Lazy load heavy feature components with `defineAsyncComponent`
- [ ] Export public API from feature's `index.ts`

#### New UI Component (components/ui/)

- [ ] Create `/src/components/ui/{component-name}/` directory
- [ ] Component must be truly reusable (used in 3+ features)
- [ ] No business logic - presentation and interaction only
- [ ] Create main component file: `ComponentName.vue`
- [ ] Include README.md with usage examples
- [ ] Export from `index.ts` for clean imports
- [ ] Use generic prop names (not domain-specific)
- [ ] Support theming with CSS variables
- [ ] Test with different Dialtone theme modes

#### New Layout Component (components/layout/)

- [ ] Place directly in `/src/components/layout/`
- [ ] Component should be part of app shell/frame
- [ ] Used by router or wraps entire views
- [ ] Manages global layout concerns
- [ ] Integrates with responsive system
- [ ] Uses container queries for adaptability
- [ ] Handles both light and dark themes
- [ ] Connected to global state if needed

---

## Import Aliases Quick Reference

✅ **All aliases are now configured and working!**

| Alias           | Resolves To                | Example                                                       |
| --------------- | -------------------------- | ------------------------------------------------------------- |
| `@/`            | `src/`                     | `import { useDataStore } from '@/store/data-store'`           |
| `@components/`  | `src/components/`          | `import FeedTemplate from '@components/FeedTemplate.vue'`     |
| `@composables/` | `src/composables/`         | `import { useTheme } from '@composables/theme/useTheme'`      |
| `@types/`       | `src/types/`               | `import type { Message } from '@types/message'`               |
| `@utils/`       | `src/utils/`               | `import { formatDate } from '@utils/dateHelpers'`             |
| `@adapters/`    | `src/adapters/`            | `import { dataSyncAdapter } from '@adapters/dataSyncAdapter'` |
| `@store/`       | `src/store/`               | `import { useDataStore } from '@store/data-store'`            |
| `@features/`    | `src/components/features/` | `import InboxList from '@features/inbox/InboxList.vue'`       |

**Migration Strategy:** Gradual adoption

- Existing files: Continue using `@/` (no refactoring needed)
- New files: Use specific aliases for clarity
- Both styles work simultaneously

Defined in: [vite.config.js](../../vite.config.js) and [tsconfig.json](../../tsconfig.json)

---

## Common Imports Cheatsheet

```typescript
// Vue 3 Core & Reactivity
import { ref, reactive, computed, watch, onMounted, defineAsyncComponent } from 'vue';
import type { Ref, ComputedRef, PropType } from 'vue';

// Lazy Loading
const HeavyComponent = defineAsyncComponent(() => import('./HeavyComponent.vue'));

// Dialtone Components (Note: DtSpinner doesn't exist - use DtSkeleton!)
import { DtButton, DtStack, DtModal, DtInput, DtCard, DtSkeleton } from '@dialpad/dialtone/vue3';
import { DtIconPhone, DtIconVideo, DtIconUsers } from '@dialpad/dialtone-icons/vue3';

// Data & State Management (Both styles work!)
// Old style (existing files):
import { useDataStore } from '@/store/data-store';
import { dataSyncAdapter } from '@/adapters/dataSyncAdapter';
// New style (new files):
import { useDataStore } from '@store/data-store';
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';
import { storeToRefs } from 'pinia';

// Composables (Both styles work!)
// Old style:
import { useTheme } from '@/composables/theme/useTheme';
import { useConversationContent } from '@/composables/data/useConversationContent';
import { useDebugLogger } from '@/utils/debugLogger';
// New style:
import { useTheme } from '@composables/theme/useTheme';
import { useConversationContent } from '@composables/data/useConversationContent';
import { useDebugLogger } from '@utils/debugLogger';

// Router
import { useRouter, useRoute } from 'vue-router';

// Types (create type files as needed)
import type { Contact } from '@types/contact';
import type { Message } from '@types/message';

// Utils
import { formatTimestamp } from '@/composables/formatting/useTimestampFormat';
import { filterMessages } from '@utils/messageUtils';
```

---

## Topic Guides

### 🎨 Component Patterns

**Modern Vue 3 components use:**

- `<script setup lang="ts">` for composition API
- `defineAsyncComponent()` for code splitting
- TypeScript interfaces for props/emits
- Reactive state with `ref()` and `reactive()`

**Key Concepts:**

- Lazy load heavy components (data tables, charts, editors)
- Use composables for shared logic
- Follow single-file component structure: template → script → style
- Component organization: props → composables → state → computed → methods → lifecycle

**[📖 Complete Guide: resources/component-patterns.md](resources/component-patterns.md)**

---

### 📊 Data Management

**PRIMARY PATTERN: IndexedDB + Cache-first**

- Three-layer architecture (App → State → Persistence)
- Use composables for data access
- Pinia stores for reactive state
- Cache-first with <1ms response time

**Data Access Patterns:**

- Use `useDataStore()` for main data access
- Use `dataSyncAdapter` for persistence
- Use `useConversationContent()` for conversation feeds
- `conversationIndex` table provides fast lookups (it's a DB table, not a composable)
- BigQuery-style filtering with `filterMessages()`

**Architecture Clarification:**

- `conversationIndex` = IndexedDB table (stores lightweight pointers)
- `useConversationContent()` = Composable that orchestrates feed loading
- Flow: Check cache → Query index table → Fetch content → Assemble feed

**[📖 Complete Guide: resources/data-management.md](resources/data-management.md)**

---

### 📁 File Organization

**Hybrid Organization Strategy:**

- `components/features/`: Domain-specific business components
- `components/ui/`: Reusable UI patterns (3+ features)
- `components/layout/`: App shell/frame components

**Feature Subdirectories (for complex features):**

```
components/features/
  inbox/
    components/   # Internal feature components
    composables/  # Feature-specific composables
    utils/        # Feature utilities
    types/        # Feature types
    index.ts      # Public exports
```

**Feature-Specific vs Shared:**

- Feature-specific: Inside `/components/features/{feature-name}/`
- Shared code: In `/src/composables/`, `/src/utils/`, `/src/types/`

**[📖 Complete Guide: resources/file-organization.md](resources/file-organization.md)**

---

### 🎨 Styling

**Dialtone-first approach:**

- Use Dialtone utility classes
- Custom classes should use a consistent project prefix (e.g., `myapp-`, `dp-`, etc.)
- LESS for component styles
- NO raw media queries (use responsive composables)

**DtStack Component (Common Pitfalls):**

- Default direction is `column` (no need to specify)
- Only add `direction` prop for: `row`, `row-reverse`, `column-reverse`
- Can render as different elements: `as="main"`, `as="header"`, etc.

**Scrolling Options (Important Distinction!):**

- `v-dt-scrollbar` directive: Custom overlay scrollbars (<1,000 items)
  - Apply to parent with ONE child only
  - Wrap Vue components: `<div v-dt-scrollbar><MyComponent /></div>`
- `DtScroller` component: Virtual scrolling (1,000+ items)
  - Requires fixed dimensions (no percentages)

**NO DtSpinner exists** - Use `DtSkeleton` for loading states!

**[📖 Complete Guide: resources/styling-guide.md](resources/styling-guide.md)**

---

### 🛣️ Routing

**Vue Router patterns:**

- Hash-based routing for GitHub Pages
- Lazy load views: `() => import('@/views/HomeView.vue')`
- Route guards for navigation control
- Typed route params

**Example:**

```typescript
// In router/index.ts
const routes: RouteRecordRaw[] = [
  {
    path: '/inbox/:id?',
    name: 'inbox',
    component: () => import('@/views/InboxView.vue'),
    props: route => ({ id: route.params.id }),
  },
];
```

**[📖 Complete Guide: resources/routing-guide.md](resources/routing-guide.md)**

---

### ⏳ Loading & Error States

**Vue 3 Patterns:**

- Use `v-if/v-else` for conditional rendering
- Loading states with reactive refs
- Error boundaries with `onErrorCaptured`
- No Suspense (experimental in Vue 3)

```vue
<template>
  <div v-if="isLoading" class="myapp-loading">
    <DtSkeleton />
    <!-- Note: No DtSpinner in Dialtone! -->
  </div>
  <div v-else-if="error" class="myapp-error">Error: {{ error.message }}</div>
  <div v-else>
    <!-- Content -->
  </div>
</template>
```

**[📖 Complete Guide: resources/loading-and-error-states.md](resources/loading-and-error-states.md)**

---

### ⚡ Performance

**Optimization Patterns:**

- `computed()`: Cached derived state
- `shallowRef()`: Large object optimization
- `defineAsyncComponent()`: Code splitting
- `v-memo`: List rendering optimization
- Debounced search with `watchDebounced()`
- Virtual scrolling for large lists
- Container queries over media queries

**[📖 Complete Guide: resources/performance.md](resources/performance.md)**

---

### 📘 TypeScript

**Standards:**

- Strict mode, no `any` type (ZERO TOLERANCE in production)
- Explicit return types on functions
- Type imports: `import type { User } from '@types/user'`
- Component prop interfaces with brief JSDoc comments
- `defineProps<Props>()` and `defineEmits<Emits>()` for type safety

**[📖 Complete Guide: resources/typescript-standards.md](resources/typescript-standards.md)**

---

### 🔧 Common Patterns

**Covered Topics:**

- Vue 3 form handling with validation
- Data table patterns with virtual scrolling
- Modal/dialog component standards
- Authentication composables
- Data sync patterns with IndexedDB
- Cross-tab synchronization
- Debug logging with `useDebugLogger`

**[📖 Complete Guide: resources/common-patterns.md](resources/common-patterns.md)**

---

### 📚 Complete Examples

**Full working examples:**

- Modern Vue 3 component with all patterns
- Complete feature structure with hybrid organization
- Data sync with IndexedDB
- Route with lazy loading
- Loading states with DtSkeleton
- Form with validation
- Composable patterns

**[📖 Complete Guide: resources/complete-examples.md](resources/complete-examples.md)**

---

## Navigation Guide

| Need to...             | Read this resource                                                   |
| ---------------------- | -------------------------------------------------------------------- |
| Create a component     | [component-patterns.md](resources/component-patterns.md)             |
| Manage data            | [data-management.md](resources/data-management.md)                   |
| Organize files/folders | [file-organization.md](resources/file-organization.md)               |
| Style components       | [styling-guide.md](resources/styling-guide.md)                       |
| Set up routing         | [routing-guide.md](resources/routing-guide.md)                       |
| Handle loading/errors  | [loading-and-error-states.md](resources/loading-and-error-states.md) |
| Optimize performance   | [performance.md](resources/performance.md)                           |
| TypeScript types       | [typescript-standards.md](resources/typescript-standards.md)         |
| Forms/Auth/Tables      | [common-patterns.md](resources/common-patterns.md)                   |
| See full examples      | [complete-examples.md](resources/complete-examples.md)               |

---

## Core Principles

1. **Cache-First Data**: IndexedDB with <1ms cached response
2. **Lazy Load Heavy Components**: Use defineAsyncComponent for code splitting
3. **Reactive State Management**: Pinia stores with composables
4. **Hybrid File Organization**: features/, ui/, layout/ structure
5. **Dialtone Design System**: Component-first with utility classes
6. **TypeScript Everything**: 100% type coverage, zero any
7. **Composable Logic**: Share functionality via composables
8. **Responsive Design**: Container queries and responsive composables
9. **Debug Logging**: Use useDebugLogger, never console.log
10. **Performance First**: Virtual scroll, lazy load, cache aggressively

---

## Quick Reference: File Structure

```
src/
  components/
    features/
      inbox/
        components/
          MessageList.vue      # Internal feature component
          MessageItem.vue      # Related component
        composables/
          useInboxData.ts      # Feature-specific composable
        utils/
          messageFilters.ts    # Feature utilities
        types/
          index.ts            # Feature types
        InboxView.vue         # Main feature component
        index.ts              # Public exports

    ui/
      CustomCard/
        CustomCard.vue        # Reusable UI component
        README.md             # Usage documentation
        index.ts              # Public export

    layout/
      MainLayout.vue          # App shell layout
      SidebarLayout.vue       # Sidebar frame

  composables/
    data/
      useConversationContent.ts  # Shared data composable
    theme/
      useTheme.ts            # Theme management

  adapters/
    dataSyncAdapter.ts        # Data sync operations

  store/
    data-store/
      index.ts                # Pinia store

  types/
    message.ts                # Shared type definitions
    conversation.ts
```

---

## Modern Component Template (Quick Copy)

```vue
<template>
  <DtStack class="myapp-component" gap="500">
    <DtCard padding="400">
      <template #header>
        <h3>{{ title }}</h3>
      </template>

      <div v-if="isLoading" class="myapp-loading">
        <DtSkeleton />
        <!-- Note: No DtSpinner in Dialtone! -->
      </div>

      <div v-else-if="error" class="myapp-error">
        {{ error.message }}
      </div>

      <template v-else>
        <!-- Main content here -->
        <DtStack gap="300">
          <p>{{ data?.description }}</p>
          <DtButton @click="handleAction" variant="primary"> Action </DtButton>
        </DtStack>
      </template>
    </DtCard>
  </DtStack>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { DtStack, DtCard, DtButton, DtSkeleton } from '@dialpad/dialtone/vue3';
import { useDataStore } from '@store/data-store';
import { useDebugLogger } from '@utils/debugLogger';
import type { FeatureData } from '@types/feature';

interface Props {
  id: string;
  title?: string;
}

interface Emits {
  (e: 'action', value: string): void;
  (e: 'update', data: FeatureData): void;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Feature Component',
});

const emit = defineEmits<Emits>();

const debug = useDebugLogger('MyComponent');

// State
const isLoading = ref(true);
const error = ref<Error | null>(null);
const data = ref<FeatureData | null>(null);
const state = ref('');

// Store
const dataStore = useDataStore();

// Computed
const isReady = computed(() => !isLoading.value && !error.value);

// Methods
const loadData = async () => {
  try {
    isLoading.value = true;
    error.value = null;
    data.value = await dataStore.getFeatureData(props.id);
    debug.log('Data loaded', { id: props.id });
  } catch (err) {
    error.value = err as Error;
    debug.error('Failed to load data', err);
  } finally {
    isLoading.value = false;
  }
};

const handleAction = () => {
  state.value = 'updated';
  emit('action', state.value);
  if (data.value) {
    emit('update', data.value);
  }
};

// Lifecycle
onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.myapp-component {
  padding: var(--dt-space-500);
}

.myapp-loading {
  display: flex;
  justify-content: center;
  padding: var(--dt-space-700);
}

.myapp-error {
  color: var(--dt-color-red-500);
  padding: var(--dt-space-400);
}
</style>
```

For complete examples, see [resources/complete-examples.md](resources/complete-examples.md)

---

## Related Skills

- **error-tracking**: Error tracking with Sentry (applies to frontend too)
- **backend-dev-guidelines**: Backend API patterns that frontend consumes

---

**Skill Status**: Modular structure with progressive loading for optimal context management
