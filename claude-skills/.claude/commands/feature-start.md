---
description: Begin implementing a new feature with analysis, planning, and initial structure
argument-hint: "Feature name and brief description - e.g., 'user notifications system'"
---

## Parse Feature Request

Feature: $ARGUMENTS

## Feature Implementation Planning

Analyze the requested feature and create a comprehensive implementation plan:

### 1. Feature Analysis

First, understand what the feature entails:

- **Core Purpose**: What problem does this solve?
- **User Impact**: Who will use this and how?
- **Scope**: Is this a small addition or major feature?
- **Integration Points**: What existing systems will this touch?

### 2. Search for Similar Patterns

Look for similar existing features in the codebase to identify patterns:

1. **Similar Features to Examine**:
   - If it's a data feature, check conversation index patterns
   - If it's UI-heavy, check inbox or conversation feed
   - If it involves state, check Pinia stores
   - If it needs real-time sync, check event hydration

2. **Components to Review**:
   - Check `/src/components/features/` for similar feature implementations
   - Review composables in `/src/composables/` for reusable logic
   - Look at store patterns in `/src/store/`

### 3. Technical Requirements

Identify technical needs:

#### Data Layer

- [ ] Does it need IndexedDB storage?
- [ ] Does it need Pinia state management?
- [ ] Does it need cross-tab synchronization?
- [ ] What data structures are required?

#### UI Components

- [ ] What new components are needed?
- [ ] Can we reuse existing Beacon components?
- [ ] Are there Dialtone components to use?
- [ ] What layouts/panels are needed?

#### Business Logic

- [ ] What composables are needed?
- [ ] What validation rules apply?
- [ ] What error states exist?
- [ ] What loading states are needed?

#### Integration

- [ ] Does it need routing changes?
- [ ] Does it need new API endpoints?
- [ ] Does it interact with existing features?
- [ ] Does it need keyboard shortcuts?

### 4. Create Implementation Checklist

Generate a structured task list:

```markdown
## {Feature Name} Implementation Tasks

### Phase 1: Foundation

- [ ] Create feature directory structure
- [ ] Set up base components
- [ ] Create necessary composables
- [ ] Add routing if needed
- [ ] Set up Pinia store if needed

### Phase 2: Core Functionality

- [ ] Implement main business logic
- [ ] Add data persistence
- [ ] Create UI components
- [ ] Add event handlers
- [ ] Implement validation

### Phase 3: Integration

- [ ] Connect to existing systems
- [ ] Add cross-tab sync if needed
- [ ] Integrate with navigation
- [ ] Add keyboard shortcuts
- [ ] Update related components

### Phase 4: Polish

- [ ] Add loading states
- [ ] Add error handling
- [ ] Add empty states
- [ ] Implement animations
- [ ] Add accessibility features

### Phase 5: Testing

- [ ] Write unit tests
- [ ] Add integration tests
- [ ] Test edge cases
- [ ] Test performance
- [ ] Test on mobile
```

### 5. Generate Initial Structure

Create the initial file structure for the feature:

#### Feature Directory Structure

```
/src/components/features/{feature-name}/
├── {FeatureName}.vue          # Main feature component
├── components/                 # Sub-components
│   └── {SubComponent}.vue
├── composables/               # Feature-specific composables
│   └── use{FeatureName}.ts
└── README.md                  # Feature documentation
```

#### Store Structure (if needed)

```
/src/store/{feature-name}-store/
├── index.ts                   # Store definition
└── types.ts                   # TypeScript interfaces
```

### 6. Create Starter Files

#### Main Component Template

```vue
<template>
  <div class="beacon-{feature-name}">
    <h2>{Feature Name}</h2>
    <!-- TODO: Implement feature UI -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
// TODO: Add imports

// TODO: Add props interface if needed

// Feature state
const isLoading = ref(false);
const error = ref<Error | null>(null);

// TODO: Implement feature logic

onMounted(() => {
  // TODO: Initialize feature
});
</script>

<style lang="less" scoped>
@import '@/styles/variables';

.beacon-{feature-name} {
  // TODO: Add styles
}
</style>
```

#### Composable Template

```typescript
import { ref, computed, Ref } from 'vue';

interface Use{FeatureName}Return {
  // TODO: Define return interface
  isLoading: Ref<boolean>;
  error: Ref<Error | null>;
  // Add more as needed
}

export function use{FeatureName}(): Use{FeatureName}Return {
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  // TODO: Implement logic

  return {
    isLoading: readonly(isLoading),
    error: readonly(error),
    // Return other values
  };
}
```

### 7. Identify Reusable Components

List existing components that can be reused:

**From Beacon:**

- Loading states: `DtSkeleton`
- Modals: `DtModal`
- Forms: `DtInput`, `DtButton`
- Lists: Check existing list components

**From Features:**

- Check similar feature components
- Look for reusable patterns
- Identify shared composables

### 8. Risk Assessment

Identify potential challenges:

- **Performance**: Will this scale with large datasets?
- **State Management**: Complex state interactions?
- **Browser Compatibility**: Any special requirements?
- **Mobile Experience**: Responsive design considerations?
- **Accessibility**: Keyboard navigation and screen readers?

## Output Summary

Provide a comprehensive summary:

### 📋 Implementation Plan Created

**Feature**: {Feature Name}

**Complexity**: [Low | Medium | High]

**Estimated Effort**: [Time estimate]

### 📁 Initial Structure

```
Created:
- Main component template
- Composable template
- Task checklist
- Directory structure plan
```

### 🔄 Reusable Components

- List components that can be reused
- Dialtone components to leverage
- Existing patterns to follow

### ⚠️ Key Considerations

- Main technical challenges
- Performance considerations
- Integration points

### 🎯 Next Steps

1. Review and refine the plan
2. Start with Phase 1 tasks
3. Create base components
4. Implement core logic

### 📝 Task Tracking

Consider using `/dev-docs` to create a full plan in `/docs/plans/active/` if this is a major feature.

## Important Notes

- **Follow Beacon Patterns**: Check similar features first
- **TypeScript Required**: All code must be properly typed
- **No `any` Types**: Use specific interfaces or `unknown`
- **Component Organization**: Place in appropriate feature folder
- **Documentation**: Update README as you build
- **Testing**: Plan for tests from the start
