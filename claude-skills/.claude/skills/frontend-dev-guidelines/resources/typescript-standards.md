# TypeScript Standards

TypeScript best practices for type safety and maintainability in Vue 3 frontend code with ZERO tolerance for `any` types.

---

## Strict Mode

### Configuration

TypeScript strict mode is **enabled** in the Beacon project:

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

**This means:**

- No implicit `any` types
- Null/undefined must be handled explicitly
- Type safety enforced throughout

---

## ZERO `any` Type Policy

### The Rule: NO ANY IN PRODUCTION CODE

```typescript
// ❌ NEVER use any in production
function handleData(data: any) {
  return data.something;
}

// ✅ Use specific types
interface MessageData {
  id: string;
  body: string;
  sender_id: string;
}

function handleData(data: MessageData) {
  return data.body;
}

// ✅ Use unknown for truly unknown data
function handleUnknown(data: unknown) {
  if (typeof data === 'object' && data !== null && 'body' in data) {
    return (data as MessageData).body;
  }
}

// ✅ Use Record for dynamic objects
function processConfig(config: Record<string, unknown>) {
  return Object.keys(config);
}
```

**If you truly don't know the type:**

- Use `unknown` (forces type checking)
- Use type guards to narrow
- Use `Record<string, unknown>` for objects
- Document why type is unknown

**Exceptions (test files only):**

- Test assertions on complex structures
- Global API mocks (with ESLint disable comment)
- Must include explicit justification comment

---

## Vue Component Typing

### Script Setup with TypeScript

```vue
<script setup lang="ts">
import { ref, computed, PropType } from 'vue';
import type { Message, User } from '@types';

// Props typing with interfaces
interface Props {
  conversationId: string;
  user: User;
  isActive?: boolean;
  maxMessages?: number;
}

const props = withDefaults(defineProps<Props>(), {
  isActive: false,
  maxMessages: 100,
});

// Emits typing
interface Emits {
  'message-sent': [message: Message];
  'update': [id: string, data: Partial<Message>];
  'close': [];
}

const emit = defineEmits<Emits>();

// Typed refs
const messages = ref<Message[]>([]);
const searchTerm = ref<string>('');
const selectedMessage = ref<Message | null>(null);

// Typed computed
const filteredMessages = computed<Message[]>(() => {
  return messages.value.filter(msg => msg.body.includes(searchTerm.value));
});

// Methods with explicit return types
const sendMessage = (text: string): void => {
  const message: Message = {
    id: generateId(),
    body: text,
    sender_id: props.user.id,
  };
  emit('message-sent', message);
};
</script>
```

### Alternative: PropType for Complex Props

```vue
<script setup lang="ts">
import { PropType } from 'vue';
import type { ConversationMembership } from '@types';

const props = defineProps({
  membership: {
    type: Object as PropType<ConversationMembership>,
    required: true,
  },
  users: {
    type: Array as PropType<User[]>,
    default: () => [],
  },
  config: {
    type: Object as PropType<Record<string, unknown>>,
    required: false,
  },
});
</script>
```

---

## Composable Typing

### Typed Composables

```typescript
// composables/useMessageData.ts
import { ref, Ref, ComputedRef } from 'vue';
import type { Message } from '@types';

interface UseMessageDataReturn {
  messages: Ref<Message[]>;
  isLoading: Ref<boolean>;
  error: Ref<Error | null>;
  loadMessages: (conversationId: string) => Promise<void>;
  addMessage: (message: Message) => void;
  messageCount: ComputedRef<number>;
}

export function useMessageData(): UseMessageDataReturn {
  const messages = ref<Message[]>([]);
  const isLoading = ref<boolean>(false);
  const error = ref<Error | null>(null);

  const loadMessages = async (conversationId: string): Promise<void> => {
    isLoading.value = true;
    try {
      const data = await fetchMessages(conversationId);
      messages.value = data;
    } catch (err) {
      error.value = err as Error;
    } finally {
      isLoading.value = false;
    }
  };

  const addMessage = (message: Message): void => {
    messages.value.push(message);
  };

  const messageCount = computed<number>(() => messages.value.length);

  return {
    messages: readonly(messages),
    isLoading: readonly(isLoading),
    error: readonly(error),
    loadMessages,
    addMessage,
    messageCount,
  };
}
```

### Generic Composables

```typescript
// composables/useAsyncData.ts
interface UseAsyncDataReturn<T> {
  data: Ref<T | null>;
  isLoading: Ref<boolean>;
  error: Ref<Error | null>;
  execute: () => Promise<void>;
}

export function useAsyncData<T>(fetcher: () => Promise<T>): UseAsyncDataReturn<T> {
  const data = ref<T | null>(null);
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  const execute = async (): Promise<void> => {
    isLoading.value = true;
    error.value = null;
    try {
      data.value = await fetcher();
    } catch (err) {
      error.value = err as Error;
    } finally {
      isLoading.value = false;
    }
  };

  return {
    data: readonly(data),
    isLoading: readonly(isLoading),
    error: readonly(error),
    execute,
  };
}
```

---

## Pinia Store Typing

### Typed Store Definition

```typescript
// store/conversation-store.ts
import { defineStore } from 'pinia';
import type { Conversation, Message } from '@types';

interface ConversationState {
  conversations: Record<string, Conversation>;
  activeConversationId: string | null;
  messages: Message[];
  isLoading: boolean;
}

export const useConversationStore = defineStore('conversation', {
  state: (): ConversationState => ({
    conversations: {},
    activeConversationId: null,
    messages: [],
    isLoading: false,
  }),

  getters: {
    activeConversation(): Conversation | undefined {
      if (!this.activeConversationId) return undefined;
      return this.conversations[this.activeConversationId];
    },

    unreadCount(): number {
      return Object.values(this.conversations).reduce((count, conv) => count + conv.unreadCount, 0);
    },
  },

  actions: {
    async loadConversation(id: string): Promise<void> {
      this.isLoading = true;
      try {
        const conversation = await fetchConversation(id);
        this.conversations[id] = conversation;
      } finally {
        this.isLoading = false;
      }
    },

    updateMessage(messageId: string, updates: Partial<Message>): void {
      const index = this.messages.findIndex(m => m.id === messageId);
      if (index !== -1) {
        this.messages[index] = { ...this.messages[index], ...updates };
      }
    },
  },
});
```

---

## Type Imports

### Use 'type' Keyword

```typescript
// ✅ CORRECT - Explicitly mark as type import
import type { User, Message } from '@types';
import type { Ref, ComputedRef } from 'vue';
import type { RouteLocationNormalized } from 'vue-router';

// ✅ CORRECT - Separate type and value imports
import { ref, computed } from 'vue';
import type { Ref } from 'vue';

// ❌ AVOID - Mixed value and type imports
import { User } from '@types'; // Unclear if type or value
```

**Benefits:**

- Clearly separates types from values
- Better tree-shaking
- Prevents circular dependencies
- TypeScript compiler optimization

---

## Utility Types

### Vue-Specific Utilities

```typescript
// Extract props type from component
import MyComponent from './MyComponent.vue';
type MyComponentProps = InstanceType<typeof MyComponent>['$props'];

// Extract emits type
type MyComponentEmits = InstanceType<typeof MyComponent>['$emit'];

// Ref unwrapping
import { Ref, UnwrapRef } from 'vue';
type UnwrappedUser = UnwrapRef<Ref<User>>;
```

### Standard TypeScript Utilities

```typescript
// Make all properties optional
type MessageUpdate = Partial<Message>;

// Select specific properties
type MessagePreview = Pick<Message, 'id' | 'body' | 'timestamp'>;

// Exclude specific properties
type PublicUser = Omit<User, 'password' | 'settings'>;

// Make all properties required
type RequiredConfig = Required<Config>;

// Type-safe object/map
const userMap: Record<string, User> = {
  user1: { id: '1', name: 'John' },
  user2: { id: '2', name: 'Jane' },
};
```

---

## Type Guards

### Basic Type Guards

```typescript
function isMessage(data: unknown): data is Message {
  return typeof data === 'object' && data !== null && 'id' in data && 'body' in data && 'sender_id' in data;
}

// Usage in Vue component
const handleData = (data: unknown): void => {
  if (isMessage(data)) {
    messages.value.push(data); // TypeScript knows it's Message
  }
};
```

### Discriminated Unions

```typescript
type ConversationItem =
  | { type: 'message'; data: Message }
  | { type: 'call'; data: Call }
  | { type: 'meeting'; data: Meeting };

const renderItem = (item: ConversationItem) => {
  switch (item.type) {
    case 'message':
      return renderMessage(item.data); // data is Message
    case 'call':
      return renderCall(item.data); // data is Call
    case 'meeting':
      return renderMeeting(item.data); // data is Meeting
  }
};
```

---

## Template Refs Typing

### Component and Element Refs

```vue
<template>
  <DtInput ref="inputRef" />
  <UserProfile ref="userProfileRef" />
  <div ref="containerRef">Content</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { DtInput } from '@dialpad/dialtone/vue3';
import UserProfile from './UserProfile.vue';

// Element ref
const containerRef = ref<HTMLDivElement>();

// Component refs
const inputRef = ref<InstanceType<typeof DtInput>>();
const userProfileRef = ref<InstanceType<typeof UserProfile>>();

onMounted(() => {
  // Access DOM element
  if (containerRef.value) {
    containerRef.value.scrollTop = 0;
  }

  // Access component methods
  if (inputRef.value) {
    inputRef.value.focus();
  }
});
</script>
```

---

## Event Handling Typing

### Native Events

```vue
<template>
  <input @input="handleInput" @keydown="handleKeydown" />
  <button @click="handleClick">Click</button>
</template>

<script setup lang="ts">
const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  console.log(target.value);
};

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Enter') {
    submitForm();
  }
};

const handleClick = (event: MouseEvent): void => {
  event.preventDefault();
  processClick();
};
</script>
```

### Custom Events

```vue
<script setup lang="ts">
// Define custom event payload types
interface MessageSentEvent {
  message: Message;
  timestamp: number;
}

// Emit with typed payload
const emit = defineEmits<{
  'message-sent': [event: MessageSentEvent];
  'error': [error: Error];
}>();

const sendMessage = () => {
  emit('message-sent', {
    message: newMessage.value,
    timestamp: Date.now(),
  });
};
</script>
```

---

## Null/Undefined Handling

### Optional Chaining in Templates

```vue
<template>
  <!-- Safe property access -->
  <div>{{ user?.profile?.name ?? 'Anonymous' }}</div>

  <!-- Safe method calls -->
  <div>{{ message?.getPreview?.() ?? 'No preview' }}</div>

  <!-- Safe array access -->
  <div>{{ items?.[0]?.title ?? 'No items' }}</div>
</template>
```

### Null Checks in Script

```typescript
// ✅ CORRECT - Explicit null checks
const userName = computed(() => {
  return user.value?.name ?? 'Unknown User';
});

// ✅ CORRECT - Guard clauses
const processUser = (user: User | null): void => {
  if (!user) {
    console.log('No user');
    return;
  }
  // user is guaranteed to be User here
  updateProfile(user);
};

// ⚠️ CAREFUL - Non-null assertion
const data = cache.get(id)!; // Only when CERTAIN it exists
```

---

## IndexedDB Typing

### Dexie Table Types

```typescript
// services/cacheService.ts
import Dexie, { Table } from 'dexie';
import type { Message, Call, ConversationIndexItem } from '@types';

class BeaconDatabase extends Dexie {
  conversationIndex!: Table<ConversationIndexItem, string>;
  messages!: Table<Message, string>;
  calls!: Table<Call, string>;

  constructor() {
    super('BeaconDatabase');
    this.version(1).stores({
      conversationIndex: 'id, conversation_id, content_type, timestamp',
      messages: 'id, conversation_id, sender_id',
      calls: 'id, conversation_id, caller_id',
    });
  }
}

export const cache = new BeaconDatabase();
```

---

## Summary

**TypeScript Checklist:**

- ✅ Strict mode enabled
- ✅ **ZERO `any` types** (use `unknown` or `Record<string, unknown>`)
- ✅ Props typed with interfaces or PropType
- ✅ Emits typed with event names and payloads
- ✅ Refs typed with generic parameters
- ✅ Composable return types defined
- ✅ Pinia stores fully typed
- ✅ Use `import type` for type imports
- ✅ Type guards for unknown data
- ✅ Template refs properly typed
- ✅ Null/undefined handled with optional chaining
- ❌ Avoid type assertions unless necessary

**See Also:**

- [component-patterns.md](component-patterns.md) - Component typing patterns
- [data-fetching.md](data-fetching.md) - Data layer typing
- [complete-examples.md](complete-examples.md) - Full TypeScript examples
