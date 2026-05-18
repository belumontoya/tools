---
name: log-signal-analyzer
description: Use proactively before commits, completing tasks, or updating documentation to evaluate debug log signal-to-noise ratio. Identifies verbose "normal operation" logs that should be removed while preserving high-signal logs (errors, warnings, state changes). Ensures console clarity by removing noisy logs that fire frequently.
---

# 🔍 Log Signal-to-Noise Analyzer

Ensures debug logs follow the signal-to-noise principle: maximize meaningful information (errors, warnings, critical state changes) while minimizing noise from normal operations.

## When to Use This Skill

**CRITICAL**: Run this analysis before:

- ✅ Creating git commits
- ✅ Marking tasks as complete
- ✅ Updating phase/plan documentation
- ✅ Creating pull requests
- ✅ Finalizing feature implementations

**Why**: Verbose logging is useful during active development, but once code works, logs should be refined to avoid drowning signal in noise.

## Signal-to-Noise Philosophy

Good debug logs follow this principle:

### High Signal (KEEP) ✅

Logs that provide valuable information when something goes wrong or state changes:

- **Errors and exceptions**: Always keep error logs
- **Warnings**: Issues that need attention but aren't fatal
- **Critical state transitions**: When data moves between major states
  - Examples: `cached → invalidated → reloaded`, `connecting → connected`, `pending → processing → complete`
- **Broadcast sync events**: Cross-tab data synchronization events
  - Examples: `create`, `update`, `delete` operations
- **Data integrity events**: Cache invalidation, data corruption detection
- **Authentication state changes**: Login, logout, session expired
- **Network failures**: API errors, timeout issues

### Low Noise (REMOVE) ❌

Logs for normal operations that fire frequently and clutter the console:

- **"Loading..." messages**: Every component mount, every data fetch
  - Example: ❌ `Loading contacts...`, `Loading conversations...`
- **"Loaded X items" success messages**: Confirmation of routine operations
  - Example: ❌ `Loaded 45 contacts`, `Loaded 12 messages`
- **"Found X" lookup confirmations**: Cache hits, successful queries
  - Example: ❌ `Found contact in cache`, `Found 3 conversations`
- **Routine cache operations**: Every cache read/write
  - Example: ❌ `Cache hit for user:123`, `Writing to cache`
- **Normal navigation**: Every route change
  - Example: ❌ `Navigating to /inbox`, `Route changed`
- **Periodic polling**: Routine background checks
  - Example: ❌ `Checking for updates...`, `Polling server`

## Examples: Before & After

### Example 1: Contact Loading

**Before (Noisy):**

```typescript
debugLogger.log('Loading contacts...'); // ❌ Fires on every load
const contacts = await loadContacts();
debugLogger.log(`Loaded ${contacts.length} contacts`); // ❌ Success confirmation
debugLogger.log('Contacts loaded successfully'); // ❌ Redundant
return contacts;
```

**After (Signal):**

```typescript
const contacts = await loadContacts();
if (contacts.length === 0) {
  debugLogger.warn('No contacts found - possible data sync issue'); // ✅ Unusual condition
}
return contacts;
```

### Example 2: Cache Operations

**Before (Noisy):**

```typescript
debugLogger.log('Checking cache for contact:', contactId); // ❌ Every lookup
const cached = cache.get(contactId);
if (cached) {
  debugLogger.log('Cache hit:', contactId); // ❌ Normal operation
  return cached;
}
debugLogger.log('Cache miss, fetching from IndexedDB'); // ❌ Normal fallback
```

**After (Signal):**

```typescript
const cached = cache.get(contactId);
if (cached) return cached;

// Only log if there's an actual problem
try {
  return await fetchFromIndexedDB(contactId);
} catch (error) {
  debugLogger.error('Failed to fetch contact from IndexedDB:', error); // ✅ Error case
  throw error;
}
```

### Example 3: State Transitions

**Before (Noisy):**

```typescript
debugLogger.log('Starting message send'); // ❌ Fires every send
const result = await sendMessage(msg);
debugLogger.log('Message sent successfully'); // ❌ Normal success
debugLogger.log('Updating UI'); // ❌ Implementation detail
updateUI(result);
```

**After (Signal):**

```typescript
try {
  const result = await sendMessage(msg);
  return result;
} catch (error) {
  debugLogger.error('Message send failed:', { messageId: msg.id, error }); // ✅ Error
  throw error;
}
```

### Example 4: Broadcast Sync (KEEP)

**Good (High Signal):**

```typescript
// ✅ KEEP - Sync events are critical for debugging cross-tab issues
debugLogger.log('Broadcasting sync event:', {
  operation: 'updateMessage',
  messageId,
  timestamp: Date.now(),
});
channel.postMessage({ operation: 'updateMessage', messageId });
```

### Example 5: Data Invalidation (KEEP)

**Good (High Signal):**

```typescript
// ✅ KEEP - State transition from cached to invalidated
debugLogger.log('Cache invalidated:', { reason: 'sync-event', keys });

// ✅ KEEP - Reloading after invalidation
debugLogger.log('Reloading data after cache invalidation');
```

## Analysis Checklist

When reviewing debug logs before committing, ask:

### For Each Log Statement

1. **Frequency**: How often does this log fire?
   - If it fires on every normal operation → likely REMOVE
   - If it fires only on errors or unusual conditions → KEEP

2. **Value**: What does this tell me when debugging?
   - "Something went wrong" → KEEP
   - "Something worked as expected" → REMOVE
   - "State changed in an important way" → KEEP

3. **Context**: Is this a critical state transition?
   - Cache invalidation → KEEP
   - Cache hit → REMOVE
   - Data sync broadcast → KEEP
   - Data fetch success → REMOVE

4. **Timing**: Is this a one-time setup or repeated operation?
   - Boot sequence initialization → KEEP (infrequent)
   - Every component mount → REMOVE (frequent)

### Console Volume Test

Run the app for 30 seconds and check console:

- **< 10 lines**: Good signal-to-noise ratio ✅
- **10-50 lines**: Acceptable, review for unnecessary noise
- **50+ lines**: Too noisy, remove normal operation logs ❌

## Common Patterns to Remove

### Pattern 1: Load-Success-Done Triad

```typescript
// ❌ REMOVE - Noisy pattern
debugLogger.log('Loading X...');
const data = await load();
debugLogger.log('Loaded X successfully');
debugLogger.log('Done loading X');
```

### Pattern 2: Cache Hit Confirmations

```typescript
// ❌ REMOVE - Every cache hit
if (cache.has(key)) {
  debugLogger.log('Cache hit for:', key);
  return cache.get(key);
}
```

### Pattern 3: Normal Navigation

```typescript
// ❌ REMOVE - Every route change
router.beforeEach((to, from, next) => {
  debugLogger.log('Navigating from', from.path, 'to', to.path);
  next();
});
```

### Pattern 4: Successful Operations

```typescript
// ❌ REMOVE - Normal success path
const result = await operation();
debugLogger.log('Operation completed successfully');
return result;
```

## Common Patterns to Keep

### Pattern 1: Error Boundaries

```typescript
// ✅ KEEP - Errors need visibility
try {
  return await riskyOperation();
} catch (error) {
  debugLogger.error('Operation failed:', error);
  throw error;
}
```

### Pattern 2: State Transitions

```typescript
// ✅ KEEP - Important state change
debugLogger.log('Connection state:', oldState, '→', newState);
if (newState === 'disconnected') {
  debugLogger.warn('Lost connection, attempting reconnect');
}
```

### Pattern 3: Sync Events

```typescript
// ✅ KEEP - Cross-tab sync debugging
window.dispatchEvent(
  new CustomEvent('beacon-sync-event', {
    detail: { operation, data, timestamp },
  })
);
debugLogger.log('Sync event dispatched:', { operation, timestamp });
```

### Pattern 4: Data Integrity

```typescript
// ✅ KEEP - Potential data corruption
if (expectedCount !== actualCount) {
  debugLogger.warn('Data mismatch:', { expectedCount, actualCount });
}
```

## Implementation Guide

### Step 1: Identify Candidates

Search for common noisy patterns:

```bash
# Find "Loading..." messages
rg "debugLogger\.log.*[Ll]oading"

# Find "Loaded X" messages
rg "debugLogger\.log.*[Ll]oaded"

# Find "Found X" messages
rg "debugLogger\.log.*[Ff]ound"

# Find cache hit logs
rg "debugLogger\.log.*[Cc]ache.*hit"
```

### Step 2: Evaluate Each Log

For each log found:

1. Read surrounding code context
2. Determine frequency (every call vs. error cases)
3. Assess value (useful for debugging vs. noise)
4. Decide: KEEP or REMOVE

### Step 3: Remove Noise

```typescript
// Simply delete the log statement
// debugLogger.log('Loading contacts...'); // REMOVED - noisy

// Or replace with error-only logging
try {
  const contacts = await loadContacts();
  // debugLogger.log('Loaded contacts'); // REMOVED - normal success
  return contacts;
} catch (error) {
  debugLogger.error('Failed to load contacts:', error); // KEPT - error case
  throw error;
}
```

### Step 4: Verify Console Clarity

After cleanup:

1. Run the application
2. Perform normal operations
3. Check console output volume
4. Ensure errors still appear clearly
5. Verify state transitions are visible

## Exceptions: When to Keep Verbose Logs

### During Active Bug Investigation

If actively debugging a specific issue, temporarily add detailed logs:

```typescript
// TODO: Remove after debugging race condition
debugLogger.log('TEMP DEBUG - State before:', state);
debugLogger.log('TEMP DEBUG - State after:', newState);
```

**Rule**: These MUST be removed before commit.

### Critical Boot Sequence

One-time logs during app initialization can stay:

```typescript
// ✅ OK - Fires once per app boot
debugLogger.log('Initializing IndexedDB schema version:', DB_VERSION);
debugLogger.log('Theme system initialized:', theme);
```

### Complex State Machines

If debugging state machines with multiple transitions:

```typescript
// ✅ OK - Important state machine debugging
debugLogger.log('Call state transition:', {
  from: oldState,
  to: newState,
  trigger: event,
  timestamp: Date.now(),
});
```

## Integration with debug-logger-enforcer

This skill complements the existing `debug-logger-enforcer`:

- **debug-logger-enforcer**: Ensures correct API usage (useDebugLogger, simpleDebugLog)
- **log-signal-analyzer**: Ensures log **content** has good signal-to-noise ratio

Both should be used together:

1. Use correct debug APIs (debug-logger-enforcer)
2. Remove noisy logs before commit (log-signal-analyzer)

## Quick Reference

### Decision Tree

```
Is this log for an error/exception?
├─ YES → KEEP ✅
└─ NO → Does it fire on every normal operation?
    ├─ YES → REMOVE ❌
    └─ NO → Is it a critical state transition or sync event?
        ├─ YES → KEEP ✅
        └─ NO → REMOVE ❌
```

### Golden Rules

1. **Errors always stay** - Never remove error logs
2. **Success logs go away** - Remove "loaded successfully" messages
3. **State transitions stay** - Keep logs showing important state changes
4. **Cache hits go away** - Remove routine cache operation logs
5. **Sync events stay** - Keep cross-tab sync debugging logs

---

**Skill Status**: ACTIVE ✅
**Complementary Skills**: debug-logger-enforcer, frontend-dev-guidelines
**Line Count**: < 500 (following 500-line rule) ✅
