---
description: Analyze components and features for performance issues and optimization opportunities
argument-hint: "Component or feature name - e.g., ConversationFeed, 'workbench data views'"
---

## Parse Target

Performance Analysis Target: $ARGUMENTS

Identify what to analyze:

1. Specific component path
2. Feature area
3. Or analyze file if path provided

## Performance Analysis

Conduct comprehensive performance analysis:

### 1. Component Rendering Analysis

#### Re-render Detection

Look for common causes of unnecessary re-renders:

- [ ] **Props Issues**:
  - Objects/arrays created inline in templates
  - Functions defined in templates
  - Unstable prop references

- [ ] **Reactive Data Issues**:
  - Overly broad reactive dependencies
  - Entire objects made reactive when only parts change
  - Missing `shallowRef` for large objects

- [ ] **Template Issues**:
  - Complex expressions in templates
  - Unnecessary reactivity in v-if/v-show
  - Missing `key` in v-for loops

```vue
<!-- ❌ Bad: Creates new object every render -->
<ChildComponent :config="{ option: value }" />

<!-- ✅ Good: Stable reference -->
<ChildComponent :config="componentConfig" />

<!-- ❌ Bad: Function created every render -->
<button @click="() => handleClick(item)"></button>
```

### 2. Computed vs Methods Analysis

Check proper usage:

```typescript
// ❌ Bad: Method for derived state
methods: {
  getFilteredItems() {
    return this.items.filter(item => item.active);
  }
}

// ✅ Good: Computed for derived state
const filteredItems = computed(() =>
  items.value.filter(item => item.active)
);

// ✅ Good: Method for actions
const handleClick = (item: Item) => {
  // Perform action
};
```

### 3. Memory and Memoization

#### Missing Memoization

Identify where memoization would help:

- [ ] Complex computed properties without proper dependencies
- [ ] Heavy calculations in watchers
- [ ] Repeated expensive operations

```typescript
// ❌ Bad: Recalculates on every access
const expensiveResult = computed(() => {
  return heavyCalculation(data.value);
});

// ✅ Good: Memoized with proper dependencies
const memoizedResult = computed(() => {
  return useMemo(() => heavyCalculation(data.value), [data.value]);
});
```

#### Memory Leaks

Check for:

- [ ] Event listeners not removed on unmount
- [ ] Intervals/timeouts not cleared
- [ ] Watchers not stopped
- [ ] Large data kept in memory unnecessarily

```typescript
// ✅ Good: Cleanup on unmount
onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
```

### 4. Virtual Scrolling Opportunities

Check if virtual scrolling needed:

```markdown
## Virtual Scrolling Check:

- List length: {count} items
- Average item height: {height}px
- Viewport items: {visible} items
- Memory usage: {estimate}MB

Recommendation:

- [ ] Virtual scrolling needed (>100 items)
- [ ] Virtual scrolling beneficial (>500 items)
- [ ] Not needed (<100 items)
```

### 5. Lazy Loading Analysis

Identify lazy loading opportunities:

#### Component Lazy Loading

```typescript
// ❌ Bad: Import everything upfront
import HeavyComponent from './HeavyComponent.vue';

// ✅ Good: Lazy load when needed
const HeavyComponent = defineAsyncComponent(() => import('./HeavyComponent.vue'));
```

#### Data Lazy Loading

- [ ] Large datasets loaded upfront
- [ ] Images without lazy loading
- [ ] Features loaded before needed

### 6. IndexedDB Query Optimization

For data-heavy features, check:

#### Query Efficiency

```typescript
// ❌ Bad: Loading all data then filtering
const allItems = await db.conversationIndex.toArray();
const filtered = allItems.filter(item => item.conversation_id === id);

// ✅ Good: Query with index
const filtered = await db.conversationIndex.where('conversation_id').equals(id).toArray();
```

#### Caching Strategy

- [ ] Cache hit rate check
- [ ] Unnecessary database calls
- [ ] Missing indexes for common queries
- [ ] Data denormalization opportunities

### 7. Bundle Size Impact

Check for:

- [ ] Large dependencies imported for small features
- [ ] Entire libraries imported vs specific functions
- [ ] Missing tree-shaking opportunities

```typescript
// ❌ Bad: Import entire library
import * as _ from 'lodash';

// ✅ Good: Import specific function
import debounce from 'lodash/debounce';
```

### 8. Reactivity Optimization

#### Reactive vs Ref

```typescript
// ❌ Bad: Reactive for primitives
const count = reactive({ value: 0 });

// ✅ Good: Ref for primitives
const count = ref(0);

// ❌ Bad: Deep reactive for large objects
const bigData = reactive(largeNestedObject);

// ✅ Good: Shallow reactive for large objects
const bigData = shallowRef(largeNestedObject);
```

### 9. Event Handling Performance

Check for:

- [ ] Excessive event listeners
- [ ] Missing event delegation
- [ ] Unnecessary event propagation
- [ ] Heavy operations in event handlers

```typescript
// ❌ Bad: Heavy operation in template
@input="complexValidation($event.target.value)"

// ✅ Good: Debounced handler
const debouncedValidation = debounce((value) => {
  complexValidation(value);
}, 300);
```

### 10. Animation Performance

Check for:

- [ ] JavaScript animations vs CSS
- [ ] Missing `will-change` hints
- [ ] Animations triggering reflow
- [ ] Non-GPU accelerated properties

## Performance Report

### 🔴 Critical Issues

List high-impact performance problems:

1. {Issue description and impact}
2. {Location in code}
3. {Suggested fix}

### 🟡 Moderate Issues

List moderate performance concerns:

1. {Issue and suggested improvement}

### 🟢 Optimization Opportunities

List nice-to-have optimizations:

1. {Potential optimization}

### 📊 Metrics Summary

```markdown
## Performance Metrics:

- Estimated re-renders: {count}
- Memory usage: ~{size}MB
- Bundle impact: +{size}KB
- Query efficiency: {rating}/10
- Reactivity score: {rating}/10
```

### 🎯 Recommended Actions

Prioritized list of fixes:

1. **High Priority**:
   - Fix {critical issue}
   - Implement {optimization}

2. **Medium Priority**:
   - Add virtual scrolling to {component}
   - Memoize {calculation}

3. **Low Priority**:
   - Lazy load {feature}
   - Optimize {minor issue}

### 💡 Code Examples

Provide specific fixes for top issues:

```typescript
// Before:
{problematic code}

// After:
{optimized code}

// Impact: {performance improvement}
```

## Monitoring Suggestions

Recommend performance monitoring:

1. **Add Performance Marks**:

```typescript
performance.mark('feature-start');
// ... feature code ...
performance.mark('feature-end');
performance.measure('feature', 'feature-start', 'feature-end');
```

2. **Track Metrics**:

- Initial load time
- Time to interactive
- Memory usage over time
- Cache hit rates

## Important Notes

- Always measure before and after optimization
- Focus on user-perceived performance
- Not all optimizations are worth the complexity
- Consider code maintainability
- Profile in production mode for accurate results
