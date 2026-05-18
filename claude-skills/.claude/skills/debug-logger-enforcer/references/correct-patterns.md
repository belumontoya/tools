# Correct Patterns

## Pattern 1: Basic TS File Logging

```typescript
// src/utils/dataProcessor.ts
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export function processChannelData(channel: Channel): ProcessedChannel {
  simpleDebugLog.log('Processing channel:', channel.id);

  if (!channel.members) {
    simpleDebugLog.warn('Channel missing members:', channel.id);
    return null;
  }

  const result = transform(channel);
  simpleDebugLog.info('Channel processed successfully:', result.id);

  return result;
}
```

## Pattern 2: Vue Composable Logging

```typescript
// src/composables/useChannelManager.ts
import { ref, computed } from 'vue';
import { useDebugLogger } from '@/utils/debugLogger';

export function useChannelManager() {
  const debugLogger = useDebugLogger();
  const channels = ref<Channel[]>([]);

  const activeChannel = computed(() => {
    debugLogger.log('Computing active channel');
    return channels.value[0];
  });

  function addChannel(channel: Channel) {
    debugLogger.log('Adding channel:', channel.id);
    channels.value.push(channel);
    debugLogger.info('Channel added, total:', channels.value.length);
  }

  return {
    channels,
    activeChannel,
    addChannel,
  };
}
```

## Pattern 3: Vue Component with Setup

```vue
<template>
  <div class="dp3-panel">
    <h2>{{ title }}</h2>
    <button @click="handleRefresh">Refresh</button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useDebugLogger } from '@/utils/debugLogger';
import { useDataStore } from '@/store/useDataStore';

const debugLogger = useDebugLogger();
const dataStore = useDataStore();

const title = ref('Channel Details');

onMounted(() => {
  debugLogger.log('ChannelDetailsPanel mounted');
  loadData();
});

async function loadData() {
  debugLogger.log('Loading channel data');

  try {
    const data = await dataStore.fetchChannel();
    debugLogger.info('Channel data loaded:', data.id);
    title.value = data.name;
  } catch (error) {
    debugLogger.error('Failed to load channel:', error);
  }
}

function handleRefresh() {
  debugLogger.log('Refresh clicked');
  loadData();
}
</script>
```

## Pattern 4: Adapter/Service Pattern

```typescript
// src/adapters/dataSync.ts
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export class DataSyncAdapter {
  async processEvent(event: UnifiedSyncEvent): Promise<SyncOperationResult> {
    simpleDebugLog.log('Processing sync event:', event.id);

    try {
      const result = await this.handleEvent(event);

      simpleDebugLog.info('Event processed successfully:', {
        id: event.id,
        entity: event.entity,
        operation: event.operation,
      });

      return result;
    } catch (error) {
      simpleDebugLog.error('Failed to process sync event:', {
        id: event.id,
        error: error.message,
      });

      throw error;
    }
  }

  private async handleEvent(event: UnifiedSyncEvent) {
    simpleDebugLog.log('Handling event:', event.operation);
    // ... logic here
  }
}
```

## Pattern 5: Conditional Detailed Logging

```typescript
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export function analyzeData(data: any[]) {
  simpleDebugLog.log('Starting analysis with', data.length, 'items');

  // Only log detailed info if debugging is enabled
  if (simpleDebugLog.isEnabled()) {
    simpleDebugLog.info('Data items:', data);
    simpleDebugLog.info('Item structure:', data[0]);
  }

  const result = performAnalysis(data);

  simpleDebugLog.log('Analysis complete, results:', result.count);

  return result;
}
```

## Pattern 6: Error Handling with Logging

```typescript
import { useDebugLogger } from '@/utils/debugLogger';

export function useDataLoader() {
  const debugLogger = useDebugLogger();

  async function loadData(id: string) {
    debugLogger.log('Loading data:', id);

    try {
      const data = await fetch(`/api/data/${id}`);

      if (!data.ok) {
        debugLogger.warn('Data load returned status:', data.status);
        return null;
      }

      const result = await data.json();
      debugLogger.info('Data loaded successfully');

      return result;
    } catch (error) {
      debugLogger.error('Data load failed:', {
        id,
        error: error.message,
        code: error.code,
      });

      return null;
    }
  }

  return { loadData };
}
```

## Pattern 7: Debugging Async Operations

```typescript
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export async function syncData() {
  simpleDebugLog.log('Sync started');
  const startTime = performance.now();

  try {
    const events = await fetchPendingEvents();
    simpleDebugLog.log('Fetched events:', events.length);

    for (const event of events) {
      simpleDebugLog.log('Processing event:', event.id);
      await processEvent(event);
    }

    const duration = performance.now() - startTime;
    simpleDebugLog.info('Sync complete in', duration, 'ms');
  } catch (error) {
    simpleDebugLog.error('Sync failed:', error);
    throw error;
  }
}
```

## Pattern 8: Using Escape Hatch (Rare)

```typescript
import { useDebugLogger } from '@/utils/debugLogger';

export function useEventListener() {
  const debugLogger = useDebugLogger();

  // Normal case: Use debugLogger
  function handleEvent(event: Event) {
    debugLogger.log('Event received:', event.type);
    processEvent(event);
  }

  // Escape hatch case: Callback outside component lifecycle
  // ⚠️ TEMPORARY - useDebugLogger not available in native event callback context
  // TODO: Replace with proper lifecycle debugging after refactoring event handling
  document.addEventListener('custom-event', e => {
    console.log('Custom event fired:', (e as CustomEvent).detail);
  });

  return { handleEvent };
}
```

## Pattern 9: State Machine Debugging

```typescript
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

export class StateMachine {
  private state: string = 'idle';

  transition(newState: string) {
    simpleDebugLog.log('State transition:', {
      from: this.state,
      to: newState,
    });

    if (!this.isValidTransition(this.state, newState)) {
      simpleDebugLog.warn('Invalid transition attempted:', {
        from: this.state,
        to: newState,
      });
      return false;
    }

    this.state = newState;
    simpleDebugLog.info('State changed to:', this.state);

    return true;
  }

  private isValidTransition(from: string, to: string): boolean {
    // validation logic
    return true;
  }
}
```

## Pattern 10: Testing with Debug Logger

```typescript
import { describe, it, expect, vi } from 'vitest';
import { simpleDebugLog } from '@/utils/simpleDebugLogger';

describe('DataProcessor', () => {
  it('logs when processing data', () => {
    // Enable debug mode for test
    (window as any).DP3_DEBUG = true;

    const logSpy = vi.spyOn(simpleDebugLog, 'log');

    processData({ id: '123' });

    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Processing'));
  });

  afterEach(() => {
    // Clean up
    (window as any).DP3_DEBUG = false;
  });
});
```
