---
description: Trace data flow through the application from source to UI
argument-hint: "Data entity or flow to trace - e.g., 'message creation', 'conversation_id: abc123'"
---

## Parse Trace Target

Target: $ARGUMENTS

Determine the data flow to trace:

1. Specific data entity (e.g., message, conversation)
2. User action flow (e.g., sending message, creating channel)
3. Data property path (e.g., user.status updates)

## Data Flow Analysis

Trace data through the three-layer architecture:

### 1. Identify Entry Point

Determine where data originates:

- [ ] **User Input**: Form submission, button click
- [ ] **API Response**: External data fetch
- [ ] **IndexedDB**: Persisted data load
- [ ] **Cross-Tab Sync**: BroadcastChannel event
- [ ] **System Event**: Timer, WebSocket, etc.

### 2. Trace Through Layers

```
┌─────────────────────────────────────────┐
│         APPLICATION LAYER               │
│    (Vue Components + Composables)       │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│          STATE LAYER                    │
│    (Pinia Stores - In-Memory)          │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│       PERSISTENCE LAYER                 │
│  (IndexedDB via Conversation Index)     │
└─────────────────────────────────────────┘
```

## Detailed Trace Steps

### Phase 1: Data Creation/Modification

#### Component Layer

Identify the originating component:

```typescript
// Example: Message sending flow
// Component: MessageComposer.vue

const { sendMessage } = useMessages();

async function handleSend() {
  // 1. User input captured
  const messageText = input.value;

  // 2. Validation
  if (!messageText.trim()) return;

  // 3. Create data object
  const message = {
    id: generateId(),
    body: messageText,
    sender_id: currentUser.id,
    timestamp: new Date().toISOString(),
  };

  // 4. Dispatch to composable
  await sendMessage(conversationId, message);
}
```

**Trace Points**:

- [ ] Component name: `{ComponentName}.vue`
- [ ] Method/handler: `{methodName}`
- [ ] Data shape: `{interface/type}`
- [ ] Validation rules applied

#### Composable Layer

Track through business logic:

```typescript
// Composable: useMessages.ts

export function useMessages() {
  const dataStore = useDataStore();
  const { addMessage } = useDataSyncAdapter();

  async function sendMessage(conversationId: string, message: Message) {
    // 1. Add to Pinia store (optimistic update)
    dataStore.addPendingMessage(message);

    try {
      // 2. Persist to IndexedDB
      await addMessage(message);

      // 3. Create index entry
      await createIndexEntry(conversationId, message);

      // 4. Mark as sent in store
      dataStore.markMessageSent(message.id);

      // 5. Trigger sync event
      broadcastSync('message-added', message);
    } catch (error) {
      // 6. Rollback on failure
      dataStore.removePendingMessage(message.id);
      throw error;
    }
  }
}
```

**Trace Points**:

- [ ] Composable name: `use{Feature}.ts`
- [ ] Methods called in sequence
- [ ] State mutations triggered
- [ ] Error handling paths

### Phase 2: State Management

#### Pinia Store Updates

Track state mutations:

```typescript
// Store: data-store/index.ts

export const useDataStore = defineStore('data', {
  state: () => ({
    messages: new Map<string, Message>(),
    pendingMessages: new Set<string>(),
    conversationFeeds: new Map<string, string[]>(),
  }),

  actions: {
    addPendingMessage(message: Message) {
      // 1. Add to pending set
      this.pendingMessages.add(message.id);

      // 2. Add to messages map
      this.messages.set(message.id, message);

      // 3. Update conversation feed
      const feedKey = message.conversation_id;
      const feed = this.conversationFeeds.get(feedKey) || [];
      this.conversationFeeds.set(feedKey, [...feed, message.id]);
    },

    markMessageSent(messageId: string) {
      // 1. Remove from pending
      this.pendingMessages.delete(messageId);

      // 2. Update message status
      const message = this.messages.get(messageId);
      if (message) {
        message.status = 'sent';
      }
    },
  },
});
```

**Trace Points**:

- [ ] Store name and location
- [ ] State properties modified
- [ ] Actions triggered
- [ ] Computed values affected

### Phase 3: Persistence Layer

#### IndexedDB Operations

Track database interactions:

```typescript
// Adapter: dataSyncAdapter.ts

async function addMessage(message: Message) {
  // 1. Begin transaction
  await db.transaction('rw', db.messages, db.conversationIndex, async () => {
    // 2. Add to messages table
    await db.messages.add(message);

    // 3. Create index entry
    const indexEntry: ConversationIndexEntry = {
      id: generateULID(),
      conversation_id: message.conversation_id,
      content_type: 'message',
      content_id: message.id,
      timestamp: message.timestamp,
      sender_id: message.sender_id,
    };

    // 4. Add to conversation index
    await db.conversationIndex.add(indexEntry);
  });

  // 5. Invalidate cache
  cacheService.invalidate(`conversation:${message.conversation_id}`);
}
```

**Trace Points**:

- [ ] Tables accessed: `[{table1}, {table2}]`
- [ ] Transaction scope
- [ ] Indexes used
- [ ] Cache invalidation keys

### Phase 4: Data Retrieval

#### Loading from Persistence

Track data fetching:

```typescript
// Service: conversationService.ts

async function loadConversationFeed(conversationId: string) {
  // 1. Check cache first
  const cached = cacheService.get(`conversation:${conversationId}`);
  if (cached && !isStale(cached)) {
    return cached.data;
  }

  // 2. Query IndexedDB
  const indexEntries = await db.conversationIndex
    .where('conversation_id')
    .equals(conversationId)
    .reverse()
    .sortBy('timestamp');

  // 3. Hydrate content
  const messages = await Promise.all(
    indexEntries.filter(entry => entry.content_type === 'message').map(entry => db.messages.get(entry.content_id))
  );

  // 4. Update cache
  cacheService.set(`conversation:${conversationId}`, {
    data: messages,
    timestamp: Date.now(),
  });

  // 5. Update store
  dataStore.setConversationFeed(conversationId, messages);

  return messages;
}
```

**Trace Points**:

- [ ] Cache hit/miss rate
- [ ] Query performance
- [ ] Data transformation steps
- [ ] Store updates triggered

### Phase 5: UI Rendering

#### Component Updates

Track reactive updates:

```typescript
// Component: ConversationFeed.vue

const route = useRoute();
const conversationId = computed(() => route.params.id as string);

// 1. Reactive data source
const { conversationFeed, isLoading } = useConversationFeed(conversationId);

// 2. Computed derived state
const sortedMessages = computed(() =>
  conversationFeed.value
    .filter(msg => !msg.deleted)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
);

// 3. Watch for changes
watch(conversationId, async (newId) => {
  if (newId) {
    await loadConversationFeed(newId);
  }
});

// 4. Template reactivity
<template>
  <div v-if="isLoading">
    <DtSkeleton />
  </div>
  <div v-else>
    <MessageItem
      v-for="message in sortedMessages"
      :key="message.id"
      :message="message"
    />
  </div>
</template>
```

**Trace Points**:

- [ ] Component re-renders triggered
- [ ] Props passed down
- [ ] Event emissions up
- [ ] DOM updates performed

## Cross-Cutting Concerns

### Event Synchronization

Track cross-tab sync:

```typescript
// Event: beacon-sync-event
window.addEventListener('beacon-sync-event', event => {
  const { operation, data } = event.detail;

  switch (operation) {
    case 'message-added':
      // Update local store
      dataStore.addMessage(data);
      break;
    case 'message-updated':
      // Update existing message
      dataStore.updateMessage(data.id, data.changes);
      break;
  }
});
```

### Error Propagation

Track error flow:

```typescript
try {
  // Operation
} catch (error) {
  // 1. Log to console (dev mode)
  console.error('[DataTrace]', error);

  // 2. Update error state
  errorStore.addError({
    type: 'data-operation',
    message: error.message,
    context: { conversationId },
  });

  // 3. Show user notification
  notify.error('Failed to send message');

  // 4. Report to monitoring (if configured)
  reportError(error);
}
```

## Trace Report

### 📊 Data Flow Summary

```markdown
## Trace: {Data Entity/Action}

### Flow Path:

1. **Entry**: {Component/Event} → {Handler}
2. **Processing**: {Composable} → {Store Action}
3. **Persistence**: {IndexedDB Table} + {Index}
4. **Retrieval**: {Cache/Query} → {Store}
5. **Display**: {Component} → {DOM}

### Timing:

- Total duration: {X}ms
- DB operations: {X}ms
- State updates: {X}ms
- Render time: {X}ms
```

### 🔍 Key Findings

1. **Data Transformations**:
   - Input format: `{shape}`
   - Stored format: `{shape}`
   - Display format: `{shape}`

2. **Performance Bottlenecks**:
   - Slow query at: `{location}`
   - Unnecessary re-renders: `{count}`
   - Missing cache: `{key}`

3. **Data Integrity**:
   - Validation gaps: `{location}`
   - Missing error handling: `{location}`
   - Race condition risk: `{scenario}`

### 🐛 Issues Discovered

1. **Critical**:
   - {Issue description and location}

2. **Warning**:
   - {Potential problem}

3. **Info**:
   - {Optimization opportunity}

### 💡 Recommendations

1. **Immediate Actions**:
   - Add validation at `{location}`
   - Implement caching for `{query}`
   - Fix race condition in `{handler}`

2. **Improvements**:
   - Optimize query with index
   - Add error boundaries
   - Implement retry logic

3. **Monitoring**:
   - Add performance marks
   - Track cache hit rates
   - Log slow queries

### 📝 Code Examples

Provide specific improvements:

```typescript
// Before: Inefficient data flow
{problematic code}

// After: Optimized flow
{improved code}

// Impact: {performance/reliability improvement}
```

## Visualization

Create a visual flow diagram:

```mermaid
graph TD
    A[User Input] --> B[Component Handler]
    B --> C[Composable Logic]
    C --> D[Pinia Store]
    D --> E[IndexedDB]
    E --> F[Cache Layer]
    F --> G[Component State]
    G --> H[DOM Render]

    E -.->|Sync Event| I[Other Tabs]
    I -.-> D
```

## Important Notes

- Data flow should be unidirectional
- Always check cache before database
- Use transactions for atomic operations
- Implement proper error boundaries
- Monitor performance metrics
- Document complex transformations
