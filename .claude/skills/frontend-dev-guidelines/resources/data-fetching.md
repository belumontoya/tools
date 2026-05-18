# Data Fetching Patterns

Modern data fetching using IndexedDB with cache-first strategies, conversation index architecture, and cross-tab synchronization.

---

## PRIMARY PATTERN: Cache-First with IndexedDB

### Why Cache-First?

Projects typically use a **cache-first strategy** with IndexedDB as the primary data layer:

**Benefits:**

- <1ms response times for cached data
- 90%+ cache hit rates
- Offline-first capabilities
- Cross-tab synchronization
- No loading spinners for cached content

### Basic Pattern

```typescript
import { useConversationContent } from '@composables/data/useConversationContent';
import { useDataStore } from '@store/data-store';

export default defineComponent({
  setup() {
    const { getConversationFeed, isLoading, error } = useConversationContent();
    const dataStore = useDataStore();

    const feedItems = ref<FeedItem[]>([]);

    const loadData = async () => {
      // 1. Check in-memory cache first (instant)
      const cached = dataStore.getCachedFeed(conversationId);
      if (cached && !isStale(cached)) {
        feedItems.value = cached;
        return;
      }

      // 2. Load from IndexedDB (fast, <20ms)
      const items = await getConversationFeed(conversationId);
      feedItems.value = items;

      // 3. Data is automatically cached for next access
    };

    onMounted(() => {
      loadData();
    });

    return { feedItems, isLoading, error };
  },
});
```

### Cache-First vs Async Loading

| Feature         | Cache-First   | Async Loading          |
| --------------- | ------------- | ---------------------- |
| Response time   | <1ms (cached) | Network latency        |
| Loading state   | Rarely shown  | Always shown initially |
| Offline support | Full          | Limited/None           |
| UX              | Instant       | Loading spinners       |
| Recommended for | **ALL data**  | External APIs only     |

---

## Conversation Index Architecture

### Core Pattern

The **Conversation Index** separates content storage from conversation ordering:

```typescript
// Index table - tracks WHAT exists and WHEN
interface ConversationIndexItem {
  id: string; // ULID (time-sortable)
  conversation_id: string;
  content_type: 'message' | 'call' | 'meeting';
  content_id: string; // UUID pointer to content
  timestamp: string; // ISO string for sorting
  user_id: string;
  pinned?: PinMetadata;
  reactions?: Reaction[];
}

// Content tables - store domain data
interface Message {
  id: string;
  sender_id: string;
  body: string;
  timestamp: string;
}
```

### Loading Conversation Data

```typescript
import { cache } from '@/services/cacheService';
import { useDataStore } from '@store/data-store';

export function useConversationData() {
  const dataStore = useDataStore();
  const debug = useDebugLogger('ConversationData');

  const getConversationFeed = async (conversationId: string) => {
    debug.time('feed-load');

    // 1. Try in-memory cache
    const cached = dataStore.conversations[conversationId];
    if (cached && Date.now() - cached.loadedAt < CACHE_TTL) {
      debug.log('Cache hit', { conversationId });
      debug.timeEnd('feed-load');
      return cached.data;
    }

    // 2. Query conversation index
    const indexItems = await cache.conversationIndex
      .where('conversation_id')
      .equals(conversationId)
      .sortBy('timestamp');

    // 3. Hydrate content from content tables
    const hydratedItems = await Promise.all(
      indexItems.map(async item => {
        switch (item.content_type) {
          case 'message':
            const message = await cache.messages.get(item.content_id);
            return { ...item, content: message };
          case 'call':
            const call = await cache.calls.get(item.content_id);
            return { ...item, content: call };
          case 'meeting':
            const meeting = await cache.meetings.get(item.content_id);
            return { ...item, content: meeting };
        }
      })
    );

    // 4. Update cache
    dataStore.conversations[conversationId] = {
      data: hydratedItems,
      loadedAt: Date.now(),
    };

    debug.timeEnd('feed-load');
    return hydratedItems;
  };

  return { getConversationFeed };
}
```

---

## Data Access Patterns

### Direct IndexedDB Access

```typescript
import { cache } from '@/services/cacheService';

// Query by conversation
const messages = await cache.messages.where('conversation_id').equals(conversationId).toArray();

// Query by user
const userMessages = await cache.messages.where('sender_id').equals(userId).sortBy('timestamp');

// Complex queries with index
const recentItems = await cache.conversationIndex
  .where('conversation_id')
  .equals(conversationId)
  .and(item => item.timestamp > oneWeekAgo)
  .limit(50)
  .toArray();
```

### Using Data Store

```typescript
import { useDataStore } from '@store/data-store';

export default defineComponent({
  setup() {
    const dataStore = useDataStore();

    // Reactive computed properties
    const messages = computed(() => dataStore.getConversationMessages(conversationId.value));

    const unreadCount = computed(() => dataStore.getUnreadCount(conversationId.value));

    const participants = computed(() => dataStore.getConversationParticipants(conversationId.value));

    return { messages, unreadCount, participants };
  },
});
```

### Using Composables

```typescript
import { useConversationContent } from '@composables/data/useConversationContent';
import { useConversationMemberships } from '@composables/data/useConversationMemberships';

export default defineComponent({
  setup() {
    const { getConversationFeed, markAsRead } = useConversationContent();
    const { getUserConversations, updateMembership } = useConversationMemberships();

    const loadUserData = async () => {
      // Get user's conversations
      const conversations = await getUserConversations(userId.value);

      // Load feed for active conversation
      const feed = await getConversationFeed(activeConversationId.value);

      // Mark as read
      await markAsRead(activeConversationId.value);
    };

    return { loadUserData };
  },
});
```

---

## Data Mutation Patterns

### Basic Mutation with Sync

```typescript
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';
import { useDataStore } from '@store/data-store';
import { useNotification } from '@composables/ui/useNotification';

export function useMessageMutations() {
  const dataStore = useDataStore();
  const { showSuccess, showError } = useNotification();
  const debug = useDebugLogger('MessageMutations');

  const sendMessage = async (message: NewMessage) => {
    debug.log('Sending message', message);

    try {
      // 1. Add to IndexedDB
      await dataSyncAdapter.addMessage(message);

      // 2. Update local state
      dataStore.addMessageToState(message);

      // 3. Broadcast to other tabs
      broadcastSyncEvent({
        operation: 'addMessage',
        data: message,
      });

      showSuccess('Message sent');
      return true;
    } catch (error) {
      debug.error('Failed to send message', error);
      showError('Failed to send message');
      return false;
    }
  };

  const updateMessage = async (messageId: string, updates: Partial<Message>) => {
    try {
      await dataSyncAdapter.updateMessage(messageId, updates);
      dataStore.updateMessageInState(messageId, updates);

      showSuccess('Message updated');
      return true;
    } catch (error) {
      showError('Failed to update message');
      return false;
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      await dataSyncAdapter.deleteMessage(messageId);
      dataStore.removeMessageFromState(messageId);

      showSuccess('Message deleted');
      return true;
    } catch (error) {
      showError('Failed to delete message');
      return false;
    }
  };

  return {
    sendMessage,
    updateMessage,
    deleteMessage,
  };
}
```

### Optimistic Updates

```typescript
export function useOptimisticUpdate() {
  const dataStore = useDataStore();

  const optimisticUpdate = async (messageId: string, updates: Partial<Message>) => {
    // 1. Store previous state for rollback
    const previousState = dataStore.messages[messageId];

    // 2. Optimistically update UI
    dataStore.updateMessageInState(messageId, {
      ...updates,
      isPending: true,
    });

    try {
      // 3. Persist to IndexedDB
      await dataSyncAdapter.updateMessage(messageId, updates);

      // 4. Finalize update
      dataStore.updateMessageInState(messageId, {
        isPending: false,
      });
    } catch (error) {
      // 5. Rollback on error
      dataStore.updateMessageInState(messageId, previousState);
      throw error;
    }
  };

  return { optimisticUpdate };
}
```

---

## Cross-Tab Synchronization

### BroadcastChannel Pattern

```typescript
// services/syncService.ts
const channel = new BroadcastChannel('dt-sync');

export function broadcastSyncEvent(event: SyncEvent) {
  channel.postMessage({
    ...event,
    timestamp: Date.now(),
    tabId: TAB_ID,
  });
}

// In components
export function useCrossTabSync() {
  const dataStore = useDataStore();

  onMounted(() => {
    channel.addEventListener('message', event => {
      // Ignore own messages
      if (event.data.tabId === TAB_ID) return;

      switch (event.data.operation) {
        case 'addMessage':
          dataStore.addMessageToState(event.data.data);
          break;
        case 'updateMessage':
          dataStore.updateMessageInState(event.data.data.id, event.data.data.updates);
          break;
        case 'deleteMessage':
          dataStore.removeMessageFromState(event.data.data.id);
          break;
      }
    });
  });

  onUnmounted(() => {
    channel.close();
  });
}
```

### LocalStorage Fallback

```typescript
// For browsers without BroadcastChannel
export function useStorageSync() {
  const handleStorageEvent = (e: StorageEvent) => {
    if (!e.key?.startsWith('dt-sync-')) return;

    try {
      const event = JSON.parse(e.newValue || '{}');
      handleSyncEvent(event);
    } catch (error) {
      console.error('Failed to parse sync event', error);
    }
  };

  onMounted(() => {
    window.addEventListener('storage', handleStorageEvent);
  });

  onUnmounted(() => {
    window.removeEventListener('storage', handleStorageEvent);
  });
}
```

---

## Pagination & Virtual Scrolling

### Pagination with IndexedDB

```typescript
export function usePaginatedData() {
  const PAGE_SIZE = 50;

  const loadPage = async (conversationId: string, page: number) => {
    const offset = page * PAGE_SIZE;

    const items = await cache.conversationIndex
      .where('conversation_id')
      .equals(conversationId)
      .offset(offset)
      .limit(PAGE_SIZE)
      .sortBy('timestamp');

    return items;
  };

  const loadMore = async () => {
    const nextPage = currentPage.value + 1;
    const items = await loadPage(conversationId.value, nextPage);

    if (items.length > 0) {
      allItems.value.push(...items);
      currentPage.value = nextPage;
      hasMore.value = items.length === PAGE_SIZE;
    } else {
      hasMore.value = false;
    }
  };

  return {
    loadMore,
    hasMore,
    items: allItems,
  };
}
```

### Virtual Scrolling for Large Lists

```vue
<template>
  <DtScroller v-if="items.length > 1000" :items="items" :item-height="80" :height="600" v-slot="{ item }">
    <MessageItem :item="item" />
  </DtScroller>

  <template v-else>
    <MessageItem v-for="item in items" :key="item.id" :item="item" />
  </template>
</template>

<script setup lang="ts">
import { DtScroller } from '@dialpad/dialtone/vue3';

const props = defineProps<{
  conversationId: string;
}>();

const { items } = useConversationData(props.conversationId);
</script>
```

---

## Error Handling

### Composable Error Handling

```typescript
export function useDataWithErrorHandling() {
  const error = ref<Error | null>(null);
  const isLoading = ref(false);
  const data = ref(null);

  const loadData = async () => {
    isLoading.value = true;
    error.value = null;

    try {
      data.value = await fetchData();
    } catch (err) {
      error.value = err as Error;
      console.error('Data load failed:', err);

      // Fallback to cached data if available
      const cached = getCachedData();
      if (cached) {
        data.value = cached;
        error.value = null; // Clear error if cache available
      }
    } finally {
      isLoading.value = false;
    }
  };

  return {
    data: readonly(data),
    error: readonly(error),
    isLoading: readonly(isLoading),
    retry: loadData,
  };
}
```

### Global Error Handler

```typescript
// main.ts
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err, info);

  // Log to error tracking service
  errorTracker.logError(err, {
    componentInfo: info,
    userId: getCurrentUserId(),
  });

  // Show user-friendly error
  showErrorNotification('An unexpected error occurred');
};
```

---

## Performance Optimization

### Batch Operations

```typescript
export function useBatchOperations() {
  const batchUpdate = async (updates: MessageUpdate[]) => {
    await cache.transaction('rw', cache.messages, cache.conversationIndex, async () => {
      for (const update of updates) {
        await cache.messages.update(update.id, update.data);

        // Update index if needed
        if (update.data.edited_at) {
          await cache.conversationIndex
            .where('content_id')
            .equals(update.id)
            .modify({ timestamp: update.data.edited_at });
        }
      }
    });

    // Single state update
    dataStore.batchUpdateMessages(updates);
  };

  return { batchUpdate };
}
```

### Selective Field Loading

```typescript
// Load only needed fields for list views
const loadMessagePreviews = async (conversationId: string) => {
  const indexes = await cache.conversationIndex.where('conversation_id').equals(conversationId).toArray();

  const previews = await Promise.all(
    indexes
      .filter(i => i.content_type === 'message')
      .map(async index => {
        const msg = await cache.messages.get(index.content_id);
        return {
          id: msg.id,
          sender: msg.sender_id,
          preview: msg.body.substring(0, 100),
          timestamp: msg.timestamp,
        };
      })
  );

  return previews;
};
```

---

## Complete Examples

### Example: Conversation Feed Component

```vue
<template>
  <div class="dt-conversation">
    <template v-if="error">
      <DtNotice kind="error">
        Failed to load conversation
        <DtButton @click="retry" size="sm">Retry</DtButton>
      </DtNotice>
    </template>

    <template v-else-if="isLoading && !hasCache">
      <DtSkeleton v-for="i in 5" :key="i" />
    </template>

    <template v-else>
      <div v-dt-scrollbar class="dt-feed">
        <div>
          <TransitionGroup name="fade">
            <MessageItem
              v-for="item in feedItems"
              :key="item.id"
              :item="item"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </TransitionGroup>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useConversationContent } from '@composables/data/useConversationContent';
import { useMessageMutations } from '@composables/data/useMessageMutations';
import { useCrossTabSync } from '@composables/sync/useCrossTabSync';
import { DtNotice, DtButton, DtSkeleton } from '@dialpad/dialtone/vue3';

const props = defineProps<{
  conversationId: string;
}>();

const { getConversationFeed, isLoading, error, hasCache } = useConversationContent();

const { updateMessage, deleteMessage } = useMessageMutations();

const feedItems = ref([]);

const loadFeed = async () => {
  feedItems.value = await getConversationFeed(props.conversationId);
};

const handleEdit = async (messageId: string, newContent: string) => {
  await updateMessage(messageId, { body: newContent });
  await loadFeed(); // Refresh
};

const handleDelete = async (messageId: string) => {
  await deleteMessage(messageId);
  await loadFeed(); // Refresh
};

// Setup cross-tab sync
useCrossTabSync();

onMounted(() => {
  loadFeed();
});
</script>
```

---

## Summary

**Data Fetching in your project:**

- ✅ Cache-first strategy with IndexedDB
- ✅ Conversation Index architecture for fast queries
- ✅ <1ms response times for cached data
- ✅ Cross-tab synchronization with BroadcastChannel
- ✅ Optimistic updates for instant UI feedback
- ✅ Virtual scrolling for large datasets
- ✅ Batch operations for performance
- ✅ Comprehensive error handling with fallbacks

**See Also:**

- [data-management.md](data-management.md) - Complete data architecture
- [common-patterns.md](common-patterns.md) - Common implementation patterns
- [performance.md](performance.md) - Performance optimization techniques
