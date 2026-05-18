# Common Patterns

Frequently used patterns for authentication, forms, modals, conversation feeds, and other common UI elements in the Beacon application.

---

## Authentication with useAuth

### Getting Current User

```typescript
import { useAuth } from '@composables/auth/useAuth';

export default defineComponent({
  setup() {
    const { user, isAuthenticated, hasRole } = useAuth();

    // Available properties:
    // - user.value.id: string
    // - user.value.email: string
    // - user.value.name: string
    // - user.value.avatar: string
    // - user.value.roles: string[]
    // - user.value.settings: UserSettings

    return {
      userInfo: computed(() => ({
        email: user.value?.email,
        name: user.value?.name,
        roles: user.value?.roles?.join(', '),
      })),
    };
  },
});
```

**NEVER make direct API calls for auth** - always use the `useAuth` composable.

---

## Forms with Vue 3

### Basic Form with Validation

```vue
<template>
  <form @submit.prevent="handleSubmit">
    <DtStack gap="400">
      <DtInput
        v-model="formData.username"
        label="Username"
        :error="errors.username"
        :description="errors.username"
        @blur="validateField('username')"
      />

      <DtInput
        v-model="formData.email"
        label="Email"
        type="email"
        :error="errors.email"
        :description="errors.email"
        @blur="validateField('email')"
      />

      <DtInput
        v-model.number="formData.age"
        label="Age"
        type="number"
        :error="errors.age"
        :description="errors.age"
        @blur="validateField('age')"
      />

      <DtButton type="submit" variant="primary" :loading="isSubmitting"> Submit </DtButton>
    </DtStack>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { DtInput, DtButton, DtStack } from '@dialpad/dialtone/vue3';
import { useNotification } from '@composables/ui/useNotification';
import { z } from 'zod';

// Zod schema for validation
const formSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  age: z.number().min(18, 'Must be 18 or older'),
});

type FormData = z.infer<typeof formSchema>;

const { showSuccess, showError } = useNotification();

const formData = reactive<FormData>({
  username: '',
  email: '',
  age: 18,
});

const errors = reactive<Partial<Record<keyof FormData, string>>>({});
const isSubmitting = ref(false);

const validateField = (field: keyof FormData) => {
  try {
    formSchema.shape[field].parse(formData[field]);
    errors[field] = '';
  } catch (error) {
    if (error instanceof z.ZodError) {
      errors[field] = error.errors[0]?.message;
    }
  }
};

const handleSubmit = async () => {
  // Validate all fields
  try {
    formSchema.parse(formData);

    isSubmitting.value = true;
    await api.submitForm(formData);
    showSuccess('Form submitted successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      error.errors.forEach(err => {
        if (err.path[0]) {
          errors[err.path[0] as keyof FormData] = err.message;
        }
      });
    } else {
      showError('Failed to submit form');
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>
```

---

## Modal Component Pattern

### Standard Modal Structure

All modals should have:

- Clear title
- Close button (X)
- Action buttons at bottom

```vue
<template>
  <DtModal v-model="isOpen" size="medium" @close="handleClose">
    <template #header>
      <div class="d-d-flex d-ai-center d-jc-space-between">
        <h3 class="d-fc-primary">{{ title }}</h3>
        <DtButton circle size="sm" importance="clear" @click="handleClose">
          <template #icon>
            <DtIconClose />
          </template>
        </DtButton>
      </div>
    </template>

    <template #content>
      <slot>
        <!-- Modal content here -->
      </slot>
    </template>

    <template #footer>
      <DtStack direction="row" gap="300">
        <DtButton importance="outlined" @click="handleClose"> Cancel </DtButton>
        <DtButton variant="primary" :loading="isLoading" @click="handleConfirm"> Confirm </DtButton>
      </DtStack>
    </template>
  </DtModal>
</template>

<script setup lang="ts">
import { DtModal, DtButton, DtStack } from '@dialpad/dialtone/vue3';
import { DtIconClose } from '@dialpad/dialtone-icons/vue3';

interface Props {
  modelValue: boolean;
  title: string;
  isLoading?: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'confirm': [];
  'close': [];
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
});

const handleClose = () => {
  isOpen.value = false;
  emit('close');
};

const handleConfirm = () => {
  emit('confirm');
};
</script>
```

---

## Conversation Feed Pattern

### Feed Component with Virtual Scrolling

```vue
<template>
  <div class="beacon-feed-container">
    <!-- Header -->
    <FeedViewHeader :conversation="conversation" :participants="participants" />

    <!-- Messages with virtual scrolling for performance -->
    <div v-dt-scrollbar class="beacon-feed-content">
      <div>
        <template v-if="isLoading">
          <DtSkeleton v-for="i in 5" :key="i" />
        </template>

        <template v-else-if="feedItems.length > 0">
          <DtScroller
            v-if="feedItems.length > 1000"
            :items="feedItems"
            :item-height="80"
            :height="600"
            v-slot="{ item }"
          >
            <FeedItem :key="item.id" :item="item" :current-user-id="currentUserId" />
          </DtScroller>

          <template v-else>
            <FeedItem v-for="item in feedItems" :key="item.id" :item="item" :current-user-id="currentUserId" />
          </template>
        </template>

        <EmptyState v-else />
      </div>
    </div>

    <!-- Message composer -->
    <MessageComposer v-if="canSendMessage" @send="handleSendMessage" />
  </div>
</template>

<script setup lang="ts">
import { useConversationContent } from '@composables/data/useConversationContent';
import { useAuth } from '@composables/auth/useAuth';
import { DtScroller, DtSkeleton } from '@dialpad/dialtone/vue3';

const props = defineProps<{
  conversationId: string;
}>();

const { user } = useAuth();
const { getConversationFeed, sendMessage } = useConversationContent();

const feedItems = ref([]);
const isLoading = ref(false);

const loadFeed = async () => {
  isLoading.value = true;
  try {
    feedItems.value = await getConversationFeed(props.conversationId);
  } finally {
    isLoading.value = false;
  }
};

const handleSendMessage = async (message: string) => {
  await sendMessage({
    conversation_id: props.conversationId,
    body: message,
    sender_id: user.value.id,
  });
  await loadFeed();
};

onMounted(() => {
  loadFeed();
});
</script>
```

---

## Data Mutation Patterns

### Update with Cache Invalidation

```typescript
import { useDataStore } from '@store/data-store';
import { useNotification } from '@composables/ui/useNotification';
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';

export function useUpdateMessage() {
  const dataStore = useDataStore();
  const { showSuccess, showError } = useNotification();
  const debug = useDebugLogger('UpdateMessage');

  const updateMessage = async (messageId: string, updates: Partial<Message>) => {
    debug.log('Updating message', { messageId, updates });

    try {
      // Update in IndexedDB
      await dataSyncAdapter.updateMessage(messageId, updates);

      // Update local state
      dataStore.updateMessageInState(messageId, updates);

      // Invalidate affected caches
      dataStore.invalidateConversationCache(updates.conversation_id);

      showSuccess('Message updated');
      return true;
    } catch (error) {
      debug.error('Failed to update message', error);
      showError('Failed to update message');
      return false;
    }
  };

  return {
    updateMessage,
  };
}

// Usage in component
const { updateMessage } = useUpdateMessage();

const handleEdit = async () => {
  await updateMessage(messageId.value, {
    body: newContent.value,
    edited_at: new Date().toISOString(),
  });
};
```

---

## State Management Patterns

### IndexedDB for Persistence (PRIMARY)

Use IndexedDB via cache service for **all persistent data**:

```typescript
// ✅ CORRECT - Using IndexedDB for data persistence
import { cache } from '@/services/cacheService';

const messages = await cache.messages.where('conversation_id').equals(conversationId).toArray();
```

### Pinia for Reactive State

Use Pinia stores for **reactive application state**:

```typescript
// ✅ CORRECT - Pinia for reactive state
import { useDataStore } from '@store/data-store';

const dataStore = useDataStore();
const messages = computed(() => dataStore.getConversationMessages(conversationId));
```

### Composables for Business Logic

Use composables for **reusable business logic**:

```typescript
// ✅ CORRECT - Composable for business logic
import { useConversationContent } from '@composables/data/useConversationContent';

const { getConversationFeed, isLoading } = useConversationContent();
const feed = await getConversationFeed(conversationId);
```

### Local State for UI

Use `ref`/`reactive` for **local UI state only**:

```typescript
// ✅ CORRECT - ref/reactive for UI state
const isModalOpen = ref(false);
const selectedTab = ref(0);
const formData = reactive({
  title: '',
  description: '',
});
```

---

## Keyboard Shortcuts

### Global Shortcuts

```typescript
import { useGlobalShortcuts } from '@composables/keyboard/useGlobalShortcuts';

const shortcuts = useGlobalShortcuts();

onMounted(() => {
  shortcuts.registerPlatformShortcut(
    'search',
    'k',
    { cmd: true },
    {
      action: () => openSearch(),
      description: 'Open search',
      announcement: 'Search opened',
    }
  );
});

onUnmounted(() => {
  shortcuts.unregisterShortcut('search');
});
```

---

## Cross-Tab Synchronization

### BroadcastChannel Pattern

```typescript
import { useBroadcastSync } from '@composables/sync/useBroadcastSync';

const { broadcastUpdate, onRemoteUpdate } = useBroadcastSync();

// Send update to other tabs
const handleLocalChange = (data: any) => {
  broadcastUpdate({
    operation: 'updateMessage',
    data,
  });
};

// React to updates from other tabs
onRemoteUpdate(event => {
  if (event.operation === 'updateMessage') {
    refreshLocalData();
  }
});
```

---

## Summary

**Common Patterns in Beacon:**

- ✅ useAuth composable for current user
- ✅ Vue 3 forms with Zod validation
- ✅ DtModal with proper structure
- ✅ Conversation feeds with virtual scrolling
- ✅ Data mutations with cache invalidation
- ✅ IndexedDB for persistence
- ✅ Pinia for reactive state
- ✅ Composables for business logic
- ✅ Keyboard shortcuts via composables
- ✅ Cross-tab sync with BroadcastChannel

**See Also:**

- [data-management.md](data-management.md) - IndexedDB and caching patterns
- [component-patterns.md](component-patterns.md) - Vue 3 component structure
- [loading-and-error-states.md](loading-and-error-states.md) - Error handling
