---
description: Systematically hunt for bugs in specific components or features
argument-hint: "Component or feature to investigate - e.g., 'FeedView', 'message sending'"
---

## Parse Investigation Target

Target: $ARGUMENTS

Identify what to investigate:

1. Specific component or feature
2. Related files and dependencies
3. Common bug patterns to check

## Systematic Bug Investigation

Perform a thorough bug hunt across multiple dimensions:

### 1. Common Vue 3 Bug Patterns

#### Reactivity Issues

Look for reactivity pitfalls:

- [ ] **Lost Reactivity**:
  - Destructuring reactive objects without `toRefs`
  - Direct array index assignment
  - Missing `.value` on refs
  - Props destructuring in script

```typescript
// ❌ Bug: Lost reactivity
const { user } = props; // Loses reactivity

// ✅ Fix: Keep reactivity
const user = toRef(props, 'user');
```

- [ ] **Stale Closures**:
  - Event handlers capturing old values
  - Callbacks in async operations
  - Timer callbacks with stale data

```typescript
// ❌ Bug: Stale closure
const count = ref(0);
setTimeout(() => {
  console.log(count.value); // May be stale
}, 1000);

// ✅ Fix: Use latest value
const count = ref(0);
setTimeout(() => {
  // Access count.value at execution time
  console.log(count.value);
}, 1000);
```

#### Memory Leaks

Check for cleanup issues:

- [ ] Event listeners not removed in `onUnmounted`
- [ ] Intervals/timeouts not cleared
- [ ] Watchers not stopped
- [ ] Global event bus subscriptions not cleaned
- [ ] WebSocket connections not closed

```typescript
// ❌ Bug: Memory leak
onMounted(() => {
  window.addEventListener('resize', handleResize);
  // No cleanup!
});

// ✅ Fix: Proper cleanup
onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
```

### 2. TypeScript Type Safety Issues

#### Unsafe Type Usage

Search for type safety problems:

- [ ] `any` type usage (forbidden in production)
- [ ] Type assertions without validation
- [ ] Missing null checks
- [ ] Incorrect generic usage

```typescript
// ❌ Bug: Unsafe type assertion
const data = response as UserData; // No validation!

// ✅ Fix: Runtime validation
const data = response;
if (isUserData(data)) {
  // Safe to use
}
```

#### Props Validation

Check component props:

- [ ] Missing required props
- [ ] Wrong prop types
- [ ] Default values for objects/arrays
- [ ] Mutating props directly

```typescript
// ❌ Bug: Default object shared across instances
const props = withDefaults(defineProps<Props>(), {
  config: {}, // Shared object!
});

// ✅ Fix: Factory function
const props = withDefaults(defineProps<Props>(), {
  config: () => ({}), // New object each time
});
```

### 3. Async Operation Bugs

#### Race Conditions

Identify timing issues:

- [ ] Multiple async calls without cancellation
- [ ] State updates after component unmount
- [ ] Concurrent mutations to same data
- [ ] Missing loading states

```typescript
// ❌ Bug: Race condition
async function fetchData(id: string) {
  const data = await api.get(id);
  // Component might be unmounted!
  result.value = data;
}

// ✅ Fix: Check if still mounted
let isMounted = true;

async function fetchData(id: string) {
  const data = await api.get(id);
  if (isMounted) {
    result.value = data;
  }
}

onUnmounted(() => {
  isMounted = false;
});
```

#### Error Handling

Check error scenarios:

- [ ] Unhandled promise rejections
- [ ] Missing try-catch blocks
- [ ] Error state not displayed to user
- [ ] Network failure handling

### 4. IndexedDB & Data Layer Bugs

#### Data Integrity

Check data operations:

- [ ] Missing atomic transactions
- [ ] Dual-write pattern violations
- [ ] Cache invalidation issues
- [ ] Schema version mismatches

```typescript
// ❌ Bug: Non-atomic dual write
await db.messages.add(message);
await db.conversationIndex.add(indexEntry); // Could fail!

// ✅ Fix: Transaction
await db.transaction('rw', db.messages, db.conversationIndex, async () => {
  await db.messages.add(message);
  await db.conversationIndex.add(indexEntry);
});
```

#### Query Performance

Look for inefficient queries:

- [ ] Missing indexes
- [ ] Loading all data then filtering
- [ ] N+1 query problems
- [ ] Missing pagination

### 5. UI/UX Bugs

#### Accessibility Issues

Check for a11y problems:

- [ ] Missing ARIA labels
- [ ] Keyboard navigation broken
- [ ] Focus traps
- [ ] Color contrast issues
- [ ] Missing alt text

#### Layout Problems

Visual bugs to check:

- [ ] Overflow issues
- [ ] Z-index conflicts
- [ ] Responsive breakpoint bugs
- [ ] CSS specificity issues
- [ ] Missing loading states

### 6. Event Handling Bugs

#### Event Propagation

Check event issues:

- [ ] Event bubbling problems
- [ ] Missing event.preventDefault()
- [ ] Multiple event handlers firing
- [ ] Event handlers on wrong element

```typescript
// ❌ Bug: Event bubbling issue
<div @click="handleDivClick">
  <button @click="handleButtonClick">Click</button>
  <!-- Both handlers fire! -->
</div>

// ✅ Fix: Stop propagation
<div @click="handleDivClick">
  <button @click.stop="handleButtonClick">Click</button>
</div>
```

### 7. Computed & Watcher Bugs

#### Infinite Loops

Check for circular dependencies:

- [ ] Computed modifying its dependencies
- [ ] Watchers triggering themselves
- [ ] Circular computed dependencies

```typescript
// ❌ Bug: Infinite loop
const items = ref([]);
const filtered = computed(() => {
  items.value.push('new'); // Modifies dependency!
  return items.value.filter(/*...*/);
});
```

#### Performance Issues

Check expensive operations:

- [ ] Heavy computations without memoization
- [ ] Watchers with immediate: true and expensive operations
- [ ] Deep watchers on large objects

### 8. Pinia Store Bugs

#### State Mutations

Check store usage:

- [ ] Direct state mutations outside actions
- [ ] Missing state initialization
- [ ] Shared mutable objects between stores
- [ ] Subscription memory leaks

### 9. Router & Navigation Bugs

#### Navigation Guards

Check routing issues:

- [ ] Infinite redirects
- [ ] Missing auth checks
- [ ] Race conditions in guards
- [ ] Params not validated

### 10. Cross-Tab Sync Bugs

#### Sync Issues

Check multi-tab behavior:

- [ ] BroadcastChannel not closed
- [ ] Sync events causing loops
- [ ] Stale data after sync
- [ ] Race conditions between tabs

## Bug Report Generation

### 🐛 Critical Bugs Found

List severe issues that need immediate attention:

1. **[Bug Type]**: {Description}
   - Location: `{file}:{line}`
   - Impact: {How it affects users}
   - Fix: {Suggested solution}

### ⚠️ Moderate Issues

List bugs that should be fixed soon:

1. **[Issue Type]**: {Description}
   - Severity: Medium
   - Affected areas: {Components/features}

### 💡 Code Smells

List potential issues that could become bugs:

1. **[Pattern]**: {Description}
   - Risk level: Low
   - Recommendation: {Improvement}

### 📊 Bug Statistics

```markdown
## Investigation Summary:

- Files analyzed: {count}
- Critical bugs: {count}
- Moderate issues: {count}
- Code smells: {count}
- Lines of code reviewed: ~{count}
```

### 🔧 Fix Priority

Prioritized action items:

1. **Immediate** (Breaking functionality):
   - Fix {critical bug}
   - Patch {security issue}

2. **High** (User-facing issues):
   - Resolve {UX bug}
   - Fix {data integrity issue}

3. **Medium** (Developer experience):
   - Improve {type safety}
   - Add {error handling}

4. **Low** (Nice to have):
   - Refactor {code smell}
   - Optimize {performance}

### 📝 Reproduction Steps

For each critical bug, provide:

```markdown
## Bug: {Title}

### Steps to Reproduce:

1. Navigate to {location}
2. Perform {action}
3. Observe {bug behavior}

### Expected Result:

{What should happen}

### Actual Result:

{What actually happens}

### Environment:

- Browser: {version}
- Component: {name}
- Data state: {relevant state}
```

### 🎯 Automated Fix Suggestions

For common bugs, provide fix commands:

```bash
# Fix ESLint issues
pnpm lint:fix

# Update types
pnpm type-check

# Format code
pnpm format
```

## Testing Recommendations

Suggest tests to prevent regressions:

1. **Unit Tests Needed**:
   - Test {edge case}
   - Validate {error handling}

2. **Integration Tests**:
   - Test {user flow}
   - Verify {data flow}

3. **E2E Tests**:
   - Test {critical path}
   - Verify {cross-tab sync}

## Important Notes

- Always test fixes thoroughly
- Consider edge cases and error states
- Check for regressions in related areas
- Document any workarounds
- Update tests to prevent recurrence
