# Data Management Guide

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Three-Layer Architecture](#three-layer-architecture)
- [Conversation Index Pattern](#conversation-index-pattern)
- [Data Access Patterns](#data-access-patterns)
- [Cache-First Strategy](#cache-first-strategy)
- [Data Sync Operations](#data-sync-operations)
- [Cross-Tab Synchronization](#cross-tab-synchronization)
- [Message Filtering](#message-filtering)
- [Performance Optimization](#performance-optimization)
- [Schema Management](#schema-management)
- [Best Practices](#best-practices)

## Architecture Overview

Beacon uses a sophisticated three-layer architecture with IndexedDB as the primary persistence layer, achieving <1ms cache response times and 90%+ cache hit rates.

### Key Principles

- **Cache-first**: Always check cache before querying database
- **Dual-write pattern**: Update both IndexedDB and state atomically
- **No runtime transformations**: Data used as-is from storage
- **Event-driven sync**: Real-time updates across tabs and components

## Three-Layer Architecture

```bash
+-------------------------------------+
|   APPLICATION LAYER                 |
|   Vue Components + Composables      |
+-------------------------------------+
                |
                v
+-------------------------------------+
|   STATE LAYER                       |
|   Pinia Stores (In-memory cache)    |
+-------------------------------------+
                |
                v
+-------------------------------------+
|   PERSISTENCE LAYER                 |
|   IndexedDB via Dexie.js            |
+-------------------------------------+
                |
                v
+-------------------------------------+
|   UI PREFERENCES                    |
|   localStorage (theme/font only)    |
+-------------------------------------+
```

### Layer Responsibilities

**Application Layer**:

- Vue components for UI
- Composables for business logic
- Direct interaction with state layer

**State Layer**:

- Pinia stores for reactive state
- In-memory caching of active data
- State synchronization logic

**Persistence Layer**:

- IndexedDB for durable storage
- Conversation Index for fast lookups
- Content tables for domain data

**UI Preferences**:

- localStorage for theme settings
- Font preferences
- Non-critical UI state

## Conversation Index Pattern

The Conversation Index is the core innovation that enables fast, flexible data access across all conversation types.

### Architecture

```typescript
// Index table - tracks WHAT exists and WHEN
interface ConversationIndexItem {
  id: string; // ULID (time-sortable)
  conversation_id: string; // Which conversation
  content_type: 'message' | 'call' | 'meeting';
  content_id: string; // UUID pointer to content table
  timestamp: string; // ISO string for sorting
  user_id: string; // Owner of this data
  pinned?: PinMetadata; // Optional pinning
  reactions?: Reaction[]; // Emoji reactions
  thread_parent_id?: string; // Threading support
}

// Content tables - store domain-specific data
interface Message {
  id: string;
  sender_id: string;
  body: string;
  timestamp: string;
  // ... message-specific fields
}

interface Call {
  id: string;
  caller_id: string;
  duration: number;
  type: 'voice' | 'video';
  // ... call-specific fields
}
```

### Key Benefits

- **Unified queries**: Single index for all content types
- **Fast lookups**: Direct index on conversation_id
- **Flexible filtering**: Query by type, time, user, etc.
- **Extensible**: Add new content types without schema changes

## Data Access Patterns

### Primary Access Pattern

```typescript
// Using the data store
import { useDataStore } from '@store/data-store';

const dataStore = useDataStore();

// Get conversation data
const messages = dataStore.getConversationMessages(conversationId);
const calls = dataStore.getConversationCalls(conversationId);

// Get user's conversations
const userConversations = dataStore.getUserConversations(userId);
```

### Using Conversation Content Composable

```typescript
import { useConversationContent } from '@composables/data/useConversationContent';

const { getConversationFeed, isLoading, error } = useConversationContent();

// Load conversation feed
const feedItems = await getConversationFeed(conversationId);
// Returns unified feed of messages, calls, meetings, etc.
```

### Direct IndexedDB Access

```typescript
import { cache } from '@/services/cacheService';

// Query conversation index
const items = await cache.conversationIndex.where('conversation_id').equals(conversationId).sortBy('timestamp');

// Get specific content
const message = await cache.messages.get(messageId);
```

## Cache-First Strategy

### Implementation

```typescript
// composables/data/useConversationContent.ts
export function useConversationContent() {
  const dataStore = useDataStore();
  const debug = useDebugLogger('ConversationContent');

  const getConversationFeed = async (conversationId: string) => {
    // 1. Check in-memory cache first
    const cached = dataStore.getCachedFeed(conversationId);
    if (cached && !isStale(cached)) {
      debug.log('Cache hit', { conversationId });
      return cached;
    }

    // 2. Query IndexedDB
    debug.log('Cache miss, querying IndexedDB', { conversationId });
    const indexItems = await cache.conversationIndex.where('conversation_id').equals(conversationId).toArray();

    // 3. Hydrate content from content tables
    const hydratedItems = await hydrateContent(indexItems);

    // 4. Update cache for next access
    dataStore.setCachedFeed(conversationId, hydratedItems);

    return hydratedItems;
  };

  return { getConversationFeed };
}
```

### Cache Invalidation

```typescript
// Automatic invalidation on updates
const updateMessage = async (messageId: string, updates: Partial<Message>) => {
  // Update database
  await cache.messages.update(messageId, updates);

  // Invalidate related caches
  dataStore.invalidateConversationCache(conversationId);

  // Broadcast sync event
  broadcastSyncEvent({
    operation: 'updateMessage',
    data: { messageId, updates },
  });
};
```

## Data Sync Operations

### Using Data Sync Adapter

```typescript
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';

// Add new message
await dataSyncAdapter.addMessage({
  conversation_id: conversationId,
  body: 'Hello world',
  sender_id: currentUserId,
});

// Update existing message
await dataSyncAdapter.updateMessage(messageId, {
  body: 'Updated message',
  edited_at: new Date().toISOString(),
});

// Delete message (soft delete)
await dataSyncAdapter.deleteMessage(messageId);
```

### Dual-Write Pattern

```typescript
// Always update both IndexedDB and index atomically
const addMessage = async (message: Message) => {
  await cache.transaction('rw', cache.messages, cache.conversationIndex, async () => {
    // 1. Write to content table
    await cache.messages.add(message);

    // 2. Write to index
    await cache.conversationIndex.add({
      id: ulid(),
      conversation_id: message.conversation_id,
      content_type: 'message',
      content_id: message.id,
      timestamp: message.timestamp,
      user_id: message.sender_id,
    });
  });

  // 3. Update state and broadcast
  dataStore.addMessageToState(message);
  broadcastSyncEvent({ operation: 'addMessage', data: message });
};
```

## Cross-Tab Synchronization

### BroadcastChannel API

```typescript
// Primary sync mechanism
const channel = new BroadcastChannel('beacon-sync');

// Send updates
channel.postMessage({
  type: 'data-update',
  operation: 'updateMessage',
  data: { messageId, updates },
  timestamp: Date.now(),
});

// Listen for updates
channel.addEventListener('message', event => {
  if (event.data.type === 'data-update') {
    handleSyncEvent(event.data);
  }
});
```

### LocalStorage Fallback

```typescript
// For browsers without BroadcastChannel
const broadcastViaStorage = (event: SyncEvent) => {
  const key = `beacon-sync-${Date.now()}`;
  localStorage.setItem(key, JSON.stringify(event));

  // Clean up after broadcast
  setTimeout(() => localStorage.removeItem(key), 100);
};

// Listen via storage events
window.addEventListener('storage', e => {
  if (e.key?.startsWith('beacon-sync-')) {
    const event = JSON.parse(e.newValue || '{}');
    handleSyncEvent(event);
  }
});
```

### Custom Sync Events

```typescript
// Sync event types
type SyncEvent =
  | { operation: 'addMessage'; data: Message }
  | { operation: 'updateMessage'; data: { id: string; updates: Partial<Message> } }
  | { operation: 'deleteMessage'; data: { id: string } }
  | { operation: 'markAsRead'; data: { conversationId: string; messageId: string } };

// Centralized sync handler
const handleSyncEvent = (event: SyncEvent) => {
  switch (event.operation) {
    case 'addMessage':
      dataStore.addMessageToState(event.data);
      break;
    case 'updateMessage':
      dataStore.updateMessageInState(event.data.id, event.data.updates);
      break;
    case 'deleteMessage':
      dataStore.removeMessageFromState(event.data.id);
      break;
    case 'markAsRead':
      dataStore.markConversationAsRead(event.data.conversationId);
      break;
  }
};
```

## Message Filtering

### BigQuery-Style Filtering

```typescript
import { filterMessages } from '@utils/messageUtils';

// Simple filter
const announcements = filterMessages(messages, {
  content_type: 'announcement',
});

// Complex multi-field filter
const filtered = filterMessages(messages, {
  content_type: 'media',
  sender_id: userId,
  date_range: {
    start: '2024-01-01',
    end: '2024-12-31',
  },
  link_domains: ['youtube.com', 'vimeo.com'],
  has_attachments: true,
});

// Custom predicate
const customFiltered = filterMessages(messages, {
  custom: msg => msg.reactions?.length > 5,
});
```

### Query Builder Pattern

```typescript
// Fluent query interface
const query = new ConversationQuery()
  .forConversation(conversationId)
  .withContentType('message', 'call')
  .fromUser(userId)
  .inDateRange(startDate, endDate)
  .withReactions()
  .sortBy('timestamp', 'desc')
  .limit(50);

const results = await query.execute();
```

## Performance Optimization

### Batch Operations

```typescript
// Batch multiple operations in single transaction
const batchUpdate = async (updates: MessageUpdate[]) => {
  await cache.transaction('rw', cache.messages, cache.conversationIndex, async () => {
    for (const update of updates) {
      await cache.messages.update(update.id, update.data);
      await cache.conversationIndex.where('content_id').equals(update.id).modify({ timestamp: update.data.edited_at });
    }
  });
};
```

### Pagination & Virtualization

```typescript
// Load data in chunks
const loadConversationPage = async (conversationId: string, offset: number = 0, limit: number = 50) => {
  return await cache.conversationIndex
    .where('conversation_id')
    .equals(conversationId)
    .offset(offset)
    .limit(limit)
    .sortBy('timestamp');
};

// Use with virtual scrolling
const { items, loadMore, hasMore } = useVirtualScroll({
  loadFn: offset => loadConversationPage(conversationId, offset),
  pageSize: 50,
});
```

### Selective Loading

```typescript
// Load only needed fields
const loadMessageSummaries = async (conversationId: string) => {
  const indexes = await cache.conversationIndex.where('conversation_id').equals(conversationId).toArray();

  // Load only id, sender, and preview
  const summaries = await Promise.all(
    indexes
      .filter(i => i.content_type === 'message')
      .map(async index => {
        const msg = await cache.messages.get(index.content_id);
        return {
          id: msg.id,
          sender: msg.sender_id,
          preview: msg.body.substring(0, 100),
        };
      })
  );

  return summaries;
};
```

## Schema Management

### Schema Definition

```typescript
// services/cacheService.ts
const db = new Dexie('BeaconDatabase');

db.version(CURRENT_VERSION).stores({
  // Conversation Index - primary lookup table
  conversationIndex: '++id, conversation_id, content_type, content_id, timestamp, user_id',

  // Content tables
  messages: 'id, conversation_id, sender_id, timestamp',
  calls: 'id, conversation_id, caller_id, start_time',
  meetings: 'id, conversation_id, organizer_id, start_time',

  // Membership tables
  conversationMemberships: '++id, user_id, conversation_id, conversation_type',

  // User preferences
  userPreferences: 'id, user_id',
});
```

### Schema Versioning

```typescript
// constants/dbVersion.ts
export const DB_SCHEMA_VERSION = 15;

// Version check on boot
const checkSchemaVersion = async () => {
  const currentVersion = await cache.verno;
  if (currentVersion !== DB_SCHEMA_VERSION) {
    // Schema mismatch - rebuild database
    await cache.delete();
    await cache.open();
    await seedDatabase();
  }
};
```

### Migration Strategy

```typescript
// Incremental migrations
db.version(16)
  .stores({
    // Add new index
    messages: 'id, conversation_id, sender_id, timestamp, *tags',
  })
  .upgrade(async trans => {
    // Migrate existing data
    await trans.messages.toCollection().modify(msg => {
      msg.tags = msg.tags || [];
    });
  });
```

## Best Practices

### 1. Always Use Composables

```typescript
// ✅ Good - Use composables
import { useConversationContent } from '@composables/data/useConversationContent';

const { getConversationFeed } = useConversationContent();
const feed = await getConversationFeed(conversationId);

// ❌ Bad - Direct IndexedDB access in components
const items = await cache.conversationIndex.toArray();
```

### 2. Handle Loading States

```typescript
const loadData = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    data.value = await dataStore.getData();
  } catch (err) {
    error.value = err;
    debug.error('Failed to load data', err);
  } finally {
    isLoading.value = false;
  }
};
```

### 3. Use Transactions for Related Updates

```typescript
// ✅ Good - Atomic transaction
await cache.transaction('rw', cache.messages, cache.conversationIndex, async () => {
  await cache.messages.update(messageId, updates);
  await cache.conversationIndex.where('content_id').equals(messageId).modify(indexUpdates);
});

// ❌ Bad - Separate operations
await cache.messages.update(messageId, updates);
await cache.conversationIndex.where('content_id').equals(messageId).modify(indexUpdates);
```

### 4. Implement Proper Error Recovery

```typescript
const robustDataLoad = async (retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await loadData();
    } catch (error) {
      if (i === retries - 1) throw error;

      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
};
```

### 5. Use Debug Logging

```typescript
import { useDebugLogger } from '@utils/debugLogger';

const debug = useDebugLogger('DataManager');

debug.log('Loading conversation', { conversationId });
debug.time('conversation-load');
// ... load data ...
debug.timeEnd('conversation-load');
```

### 6. Optimize Query Patterns

```typescript
// ✅ Good - Single query with index
const items = await cache.conversationIndex.where('conversation_id').equals(conversationId).sortBy('timestamp');

// ❌ Bad - Multiple queries
const messages = await cache.messages.where('conversation_id').equals(conversationId).toArray();
const calls = await cache.calls.where('conversation_id').equals(conversationId).toArray();
const combined = [...messages, ...calls].sort((a, b) => a.timestamp - b.timestamp);
```

## Common Patterns

### Load Conversation with Cache

```typescript
export function useConversationLoader() {
  const dataStore = useDataStore();
  const debug = useDebugLogger('ConversationLoader');

  const loadConversation = async (conversationId: string) => {
    // Check cache
    const cached = dataStore.conversations[conversationId];
    if (cached && Date.now() - cached.loadedAt < CACHE_TTL) {
      debug.log('Using cached conversation', { conversationId });
      return cached.data;
    }

    // Load from IndexedDB
    debug.log('Loading from IndexedDB', { conversationId });
    const data = await fetchConversationData(conversationId);

    // Update cache
    dataStore.conversations[conversationId] = {
      data,
      loadedAt: Date.now(),
    };

    return data;
  };

  return { loadConversation };
}
```

### Real-time Updates

```typescript
export function useRealtimeUpdates(conversationId: string) {
  const dataStore = useDataStore();

  onMounted(() => {
    // Subscribe to updates
    const channel = new BroadcastChannel('beacon-sync');

    const handler = (event: MessageEvent) => {
      if (event.data.conversationId === conversationId) {
        handleUpdate(event.data);
      }
    };

    channel.addEventListener('message', handler);

    onUnmounted(() => {
      channel.removeEventListener('message', handler);
      channel.close();
    });
  });

  const handleUpdate = (update: SyncEvent) => {
    // Update local state
    dataStore.applyUpdate(update);
  };
}
```

## Related Resources

- [Cache Service Documentation](/src/services/cacheService.ts)
- [Data Sync Adapter](/src/adapters/dataSyncAdapter.ts)
- [Conversation Index Architecture](/docs/conversation-index-architecture.md)
- [Performance Guide](performance.md)
