# Loading & Error States Guide

## Table of Contents

- [Core Principles](#core-principles)
- [Loading States in Vue 3](#loading-states-in-vue-3)
- [Error Handling](#error-handling)
- [Async Data Patterns](#async-data-patterns)
- [Loading Components](#loading-components)
- [Error Boundaries](#error-boundaries)
- [User Feedback](#user-feedback)
- [Best Practices](#best-practices)
- [Anti-Patterns](#anti-patterns)
- [Complete Examples](#complete-examples)

## Core Principles

### Vue 3 Loading Philosophy

- **No Suspense**: Vue 3's Suspense is experimental - use v-if/v-else
- **DtSkeleton for Loading**: No DtSpinner exists in Dialtone
- **Prevent Layout Shift**: Reserve space while loading
- **Progressive Enhancement**: Show partial content when possible

### Error Handling Strategy

- **Graceful Degradation**: Always provide fallback UI
- **User-Friendly Messages**: Clear, actionable error messages
- **Recovery Actions**: Allow users to retry failed operations
- **Debug Logging**: Use useDebugLogger for developer visibility

## Loading States in Vue 3

### Basic Pattern with v-if/v-else

```vue
<template>
  <div class="beacon-container">
    <!-- Loading state -->
    <div v-if="isLoading" class="beacon-loading">
      <DtSkeleton />
      <DtSkeleton type="text" :lines="3" />
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="beacon-error">
      <DtNotice kind="error">
        {{ error.message }}
        <DtButton @click="retry" size="small">Retry</DtButton>
      </DtNotice>
    </div>

    <!-- Success state -->
    <div v-else class="beacon-content">
      {{ data }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { DtSkeleton, DtNotice, DtButton } from '@dialpad/dialtone/vue3';

const isLoading = ref(false);
const error = ref<Error | null>(null);
const data = ref(null);

const loadData = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    data.value = await fetchData();
  } catch (err) {
    error.value = err as Error;
  } finally {
    isLoading.value = false;
  }
};

const retry = () => loadData();
</script>
```

### Progressive Loading

```vue
<template>
  <div class="beacon-feed">
    <!-- Show header immediately -->
    <header class="beacon-feed__header">
      <h2>{{ title }}</h2>
    </header>

    <!-- Show skeleton while loading content -->
    <div class="beacon-feed__content">
      <template v-if="isLoading">
        <DtSkeleton v-for="i in 5" :key="i" type="text" />
      </template>

      <template v-else-if="items.length">
        <FeedItem v-for="item in items" :key="item.id" :item="item" />
      </template>

      <div v-else class="beacon-empty">
        <DtNotice kind="info">No items to display</DtNotice>
      </div>
    </div>
  </div>
</template>
```

## Error Handling

### Try-Catch Pattern

```typescript
const loadConversation = async () => {
  const debug = useDebugLogger('ConversationLoader');

  try {
    isLoading.value = true;
    error.value = null;

    debug.log('Loading conversation', { id: conversationId });
    const response = await dataStore.getConversation(conversationId);

    if (!response) {
      throw new Error('Conversation not found');
    }

    data.value = response;
    debug.log('Conversation loaded successfully');
  } catch (err) {
    error.value = err as Error;
    debug.error('Failed to load conversation', err);

    // User-friendly error message
    errorMessage.value = getErrorMessage(err);
  } finally {
    isLoading.value = false;
  }
};

// Error message helper
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    // Known error types
    if (error.message.includes('404')) {
      return 'Conversation not found';
    }
    if (error.message.includes('network')) {
      return 'Network error. Please check your connection.';
    }
    return error.message;
  }
  return 'An unexpected error occurred';
};
```

### Error Recovery

```vue
<template>
  <div class="beacon-error-container">
    <DtNotice v-if="error" kind="error" :title="errorTitle" dismissible @dismiss="clearError">
      <p>{{ errorMessage }}</p>

      <template #actions>
        <DtButton @click="retry" size="small" variant="primary"> Try Again </DtButton>
        <DtButton @click="goBack" size="small" variant="secondary"> Go Back </DtButton>
      </template>
    </DtNotice>
  </div>
</template>

<script setup lang="ts">
const retry = async () => {
  clearError();
  await loadData();
};

const clearError = () => {
  error.value = null;
  errorMessage.value = '';
};

const goBack = () => {
  router.back();
};
</script>
```

## Async Data Patterns

### Composable with Loading States

```typescript
// composables/data/useAsyncData.ts
import { ref, Ref } from 'vue';
import { useDebugLogger } from '@utils/debugLogger';

interface UseAsyncDataReturn<T> {
  data: Ref<T | null>;
  isLoading: Ref<boolean>;
  error: Ref<Error | null>;
  execute: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useAsyncData<T>(fetchFn: () => Promise<T>, options = { immediate: true }): UseAsyncDataReturn<T> {
  const debug = useDebugLogger('AsyncData');

  const data = ref<T | null>(null);
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  const execute = async () => {
    isLoading.value = true;
    error.value = null;

    try {
      debug.log('Fetching data');
      data.value = await fetchFn();
      debug.log('Data fetched successfully');
    } catch (err) {
      error.value = err as Error;
      debug.error('Failed to fetch data', err);
    } finally {
      isLoading.value = false;
    }
  };

  const refresh = () => execute();

  if (options.immediate) {
    onMounted(() => execute());
  }

  return {
    data,
    isLoading,
    error,
    execute,
    refresh,
  };
}
```

### Using the Composable

```vue
<template>
  <div class="beacon-data-view">
    <DtSkeleton v-if="isLoading" />

    <DtNotice v-else-if="error" kind="error">
      {{ error.message }}
      <DtButton @click="refresh" size="small">Retry</DtButton>
    </DtNotice>

    <div v-else-if="data">
      <!-- Display data -->
      {{ data }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAsyncData } from '@composables/data/useAsyncData';

const { data, isLoading, error, refresh } = useAsyncData(() => fetchUserData(userId), { immediate: true });
</script>
```

## Loading Components

### DtSkeleton Usage

**IMPORTANT: No DtSpinner exists - always use DtSkeleton!**

```vue
<template>
  <!-- Basic skeleton -->
  <DtSkeleton />

  <!-- Text skeleton with multiple lines -->
  <DtSkeleton type="text" :lines="3" />

  <!-- Custom width/height -->
  <DtSkeleton type="rectangle" :width="200" :height="100" />

  <!-- Circular skeleton (for avatars) -->
  <DtSkeleton type="circle" :size="40" />

  <!-- Complex skeleton layout -->
  <div class="beacon-skeleton-card">
    <DtSkeleton type="circle" :size="48" />
    <div class="beacon-skeleton-content">
      <DtSkeleton type="text" :width="150" />
      <DtSkeleton type="text" :lines="2" />
    </div>
  </div>
</template>

<style lang="less" scoped>
.beacon-skeleton-card {
  display: flex;
  gap: var(--dt-space-300);

  .beacon-skeleton-content {
    flex: 1;
  }
}
</style>
```

### Custom Loading Component

```vue
<!-- components/BeaconLoader.vue -->
<template>
  <div class="beacon-loader" :class="`beacon-loader--${size}`">
    <DtStack gap="300" align="center">
      <DtSkeleton type="circle" :size="iconSize" />
      <DtSkeleton v-if="showText" type="text" :width="textWidth" />
    </DtStack>
  </div>
</template>

<script setup lang="ts">
interface Props {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  showText: true,
});

const iconSize = computed(() => {
  const sizes = { small: 24, medium: 40, large: 56 };
  return sizes[props.size];
});

const textWidth = computed(() => {
  const widths = { small: 80, medium: 120, large: 160 };
  return widths[props.size];
});
</script>

<style lang="less" scoped>
.beacon-loader {
  display: flex;
  justify-content: center;
  padding: var(--dt-space-500);

  &--small {
    min-height: 100px;
  }
  &--medium {
    min-height: 200px;
  }
  &--large {
    min-height: 300px;
  }
}
</style>
```

## Error Boundaries

### Vue 3 Error Handling

```vue
<!-- components/ErrorBoundary.vue -->
<template>
  <div v-if="hasError" class="beacon-error-boundary">
    <DtNotice kind="error" title="Something went wrong">
      <p>{{ errorMessage }}</p>
      <template #actions>
        <DtButton @click="reset" variant="primary" size="small"> Try Again </DtButton>
      </template>
    </DtNotice>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue';
import { DtNotice, DtButton } from '@dialpad/dialtone/vue3';
import { useDebugLogger } from '@utils/debugLogger';

const debug = useDebugLogger('ErrorBoundary');

const hasError = ref(false);
const errorMessage = ref('');

onErrorCaptured((error: Error) => {
  debug.error('Component error caught', error);
  hasError.value = true;
  errorMessage.value = error.message || 'An unexpected error occurred';

  // Prevent error propagation
  return false;
});

const reset = () => {
  hasError.value = false;
  errorMessage.value = '';
  // Optionally emit event to parent
  emit('reset');
};
</script>
```

### Using Error Boundaries

```vue
<template>
  <ErrorBoundary @reset="handleReset">
    <RiskyComponent :data="data" />
  </ErrorBoundary>
</template>

<script setup lang="ts">
import ErrorBoundary from '@components/ErrorBoundary.vue';
import RiskyComponent from './RiskyComponent.vue';

const handleReset = () => {
  // Reload data or reset state
  loadData();
};
</script>
```

## User Feedback

### Toast Notifications

```typescript
// composables/ui/useToast.ts
import { ref } from 'vue';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

const toasts = ref<Toast[]>([]);

export function useToast() {
  const showToast = (message: string, type: Toast['type'] = 'info', duration = 3000) => {
    const id = Date.now().toString();
    const toast: Toast = { id, message, type, duration };

    toasts.value.push(toast);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id: string) => {
    const index = toasts.value.findIndex(t => t.id === id);
    if (index > -1) {
      toasts.value.splice(index, 1);
    }
  };

  const showSuccess = (message: string) => showToast(message, 'success');
  const showError = (message: string) => showToast(message, 'error');
  const showWarning = (message: string) => showToast(message, 'warning');
  const showInfo = (message: string) => showToast(message, 'info');

  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
  };
}
```

### Using Toast Notifications

```vue
<template>
  <div>
    <DtButton @click="saveData">Save</DtButton>

    <!-- Toast container -->
    <div class="beacon-toast-container">
      <TransitionGroup name="toast">
        <DtNotice
          v-for="toast in toasts"
          :key="toast.id"
          :kind="toast.type"
          dismissible
          @dismiss="removeToast(toast.id)"
        >
          {{ toast.message }}
        </DtNotice>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '@composables/ui/useToast';

const { toasts, showSuccess, showError, removeToast } = useToast();

const saveData = async () => {
  try {
    await api.save(data);
    showSuccess('Data saved successfully');
  } catch (error) {
    showError('Failed to save data');
  }
};
</script>

<style lang="less" scoped>
.beacon-toast-container {
  position: fixed;
  top: var(--dt-space-500);
  right: var(--dt-space-500);
  z-index: 9999;

  .dt-notice {
    margin-bottom: var(--dt-space-300);
  }
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
```

## Best Practices

### 1. Always Handle Loading States

```vue
<!-- ✅ GOOD - Complete state handling -->
<template>
  <div v-if="isLoading"><DtSkeleton /></div>
  <div v-else-if="error">Error: {{ error.message }}</div>
  <div v-else>{{ data }}</div>
</template>

<!-- ❌ BAD - No loading/error handling -->
<template>
  <div>{{ data }}</div>
</template>
```

### 2. Prevent Layout Shift

```vue
<!-- ✅ GOOD - Reserved space -->
<template>
  <div class="beacon-card" style="min-height: 200px;">
    <DtSkeleton v-if="isLoading" />
    <CardContent v-else :data="data" />
  </div>
</template>

<!-- ❌ BAD - Height changes -->
<template>
  <div v-if="isLoading" style="height: 50px;">
    <DtSkeleton />
  </div>
  <div v-else style="height: 200px;">
    <CardContent :data="data" />
  </div>
</template>
```

### 3. Provide User Feedback

```typescript
// ✅ GOOD - Clear feedback
const deleteItem = async () => {
  try {
    isDeleting.value = true;
    await api.delete(itemId);
    showSuccess('Item deleted successfully');
    router.push('/items');
  } catch (error) {
    showError('Failed to delete item. Please try again.');
  } finally {
    isDeleting.value = false;
  }
};

// ❌ BAD - Silent failure
const deleteItem = async () => {
  try {
    await api.delete(itemId);
  } catch (error) {
    // Silent failure - user doesn't know what happened
  }
};
```

### 4. Use Debug Logging

```typescript
// ✅ GOOD - Comprehensive logging
const debug = useDebugLogger('DataLoader');

const loadData = async () => {
  debug.log('Starting data load', { userId });
  debug.time('data-load');

  try {
    const data = await fetchData();
    debug.log('Data loaded', { count: data.length });
    debug.timeEnd('data-load');
    return data;
  } catch (error) {
    debug.error('Data load failed', error);
    throw error;
  }
};

// ❌ BAD - No logging
const loadData = async () => {
  return await fetchData();
};
```

## Anti-Patterns

### 1. Early Returns

```vue
<!-- ❌ WRONG - Early return causes layout shift -->
<template>
  <DtSkeleton v-if="isLoading" />
  <template v-else>
    <div class="beacon-content">
      <!-- Complex layout -->
    </div>
  </template>
</template>

<!-- ✅ CORRECT - Consistent layout -->
<template>
  <div class="beacon-content">
    <DtSkeleton v-if="isLoading" />
    <template v-else>
      <!-- Content with same container -->
    </template>
  </div>
</template>
```

### 2. Using DtSpinner

```vue
<!-- ❌ WRONG - DtSpinner doesn't exist! -->
<DtSpinner v-if="loading" />

<!-- ✅ CORRECT - Use DtSkeleton -->
<DtSkeleton v-if="loading" />
```

### 3. Ignoring Errors

```typescript
// ❌ WRONG - Swallowing errors
try {
  await loadData();
} catch (error) {
  // Error ignored - user has no idea what happened
}

// ✅ CORRECT - Handle errors properly
try {
  await loadData();
} catch (error) {
  debug.error('Load failed', error);
  errorMessage.value = 'Failed to load data';
  showError('Unable to load data. Please try again.');
}
```

## Complete Examples

### Full Component with Loading/Error States

```vue
<template>
  <div class="beacon-conversation-view">
    <!-- Header (always visible) -->
    <header class="beacon-conversation-view__header">
      <h1>{{ conversationTitle }}</h1>
    </header>

    <!-- Content with loading/error states -->
    <ErrorBoundary @reset="loadConversation">
      <div class="beacon-conversation-view__content">
        <!-- Loading state -->
        <template v-if="isLoading">
          <DtSkeleton v-for="i in 10" :key="i" type="text" />
        </template>

        <!-- Error state -->
        <template v-else-if="error">
          <DtNotice kind="error" :title="errorTitle">
            <p>{{ errorMessage }}</p>
            <template #actions>
              <DtButton @click="retry" variant="primary" size="small"> Try Again </DtButton>
              <DtButton @click="goHome" variant="secondary" size="small"> Go Home </DtButton>
            </template>
          </DtNotice>
        </template>

        <!-- Empty state -->
        <template v-else-if="!messages.length">
          <DtNotice kind="info"> No messages in this conversation yet. </DtNotice>
        </template>

        <!-- Success state -->
        <template v-else>
          <TransitionGroup name="message" tag="div">
            <MessageItem v-for="message in messages" :key="message.id" :message="message" @error="handleMessageError" />
          </TransitionGroup>
        </template>
      </div>
    </ErrorBoundary>

    <!-- Loading more indicator -->
    <div v-if="isLoadingMore" class="beacon-conversation-view__loader">
      <DtSkeleton type="text" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DtSkeleton, DtNotice, DtButton } from '@dialpad/dialtone/vue3';
import { useConversationContent } from '@composables/data/useConversationContent';
import { useDebugLogger } from '@utils/debugLogger';
import { useToast } from '@composables/ui/useToast';
import ErrorBoundary from '@components/ErrorBoundary.vue';
import MessageItem from './MessageItem.vue';

const route = useRoute();
const router = useRouter();
const debug = useDebugLogger('ConversationView');
const { showError } = useToast();

// Props
const conversationId = computed(() => route.params.id as string);

// State
const isLoading = ref(false);
const isLoadingMore = ref(false);
const error = ref<Error | null>(null);
const messages = ref([]);

// Computed
const conversationTitle = computed(() => messages.value[0]?.conversationName || 'Conversation');

const errorTitle = computed(() => {
  if (error.value?.message.includes('404')) {
    return 'Conversation Not Found';
  }
  return 'Unable to Load Conversation';
});

const errorMessage = computed(() => {
  if (error.value?.message.includes('network')) {
    return 'Please check your internet connection and try again.';
  }
  return error.value?.message || 'An unexpected error occurred.';
});

// Methods
const loadConversation = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    debug.log('Loading conversation', { id: conversationId.value });
    const { getConversationFeed } = useConversationContent();
    messages.value = await getConversationFeed(conversationId.value);
    debug.log('Conversation loaded', { messageCount: messages.value.length });
  } catch (err) {
    error.value = err as Error;
    debug.error('Failed to load conversation', err);
  } finally {
    isLoading.value = false;
  }
};

const retry = () => loadConversation();

const goHome = () => router.push('/');

const handleMessageError = (messageError: Error) => {
  debug.error('Message error', messageError);
  showError('Failed to load message');
};

// Lifecycle
onMounted(() => {
  loadConversation();
});
</script>

<style lang="less" scoped>
.beacon-conversation-view {
  display: flex;
  flex-direction: column;
  height: 100%;

  &__header {
    padding: var(--dt-space-500);
    border-bottom: 1px solid var(--dt-color-border-subtle);
  }

  &__content {
    flex: 1;
    overflow-y: auto;
    padding: var(--dt-space-400);
  }

  &__loader {
    padding: var(--dt-space-400);
    text-align: center;
  }
}

// Transitions
.message-enter-active,
.message-leave-active {
  transition: all 0.3s ease;
}

.message-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.message-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
```

## Related Resources

- [Component Patterns](component-patterns.md) - Vue component structure
- [Data Management](data-management.md) - Async data patterns
- [Performance Guide](performance.md) - Loading optimization
- [Debugging Guide](/docs/debugging-guide.md) - Debug logging patterns
