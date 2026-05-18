# File Organization

Proper file and directory structure for maintainable, scalable Vue 3 frontend code in your project.

---

## Beacon Component Organization: Hybrid Strategy

Projects typically use a **hybrid organization strategy** that separates components by purpose:

### Directory Structure Overview

```bash
src/components/
├── features/        # Domain-specific feature components
├── ui/              # Reusable UI patterns (design system extensions)
├── layout/          # App-level layout components
├── recipes/         # Dialtone recipe implementations
├── dev-tools/       # Development utilities
└── examples/        # Example/demo components
```

---

## features/ Directory

**Purpose**: Domain-specific components tied to business features

**When to use:**

- Component is specific to a domain (inbox, callbar, contacts, messages)
- Has feature-specific business logic
- Has its own data/state management
- Would only be used in that feature context

**Examples:**

- `features/inbox/` - Inbox list, filters, message details
- `features/callbar/` - Call UI, overlays, controls
- `features/messages/` - Message composer, feed items, templates
- `features/conversation/` - Conversation previews, headers
- `features/workbench/` - Dev tools data views

**Structure:**

```bash
features/
  inbox/
    InboxList.vue
    InboxListItem.vue
    InboxDetailHeader.vue
    InboxFilters.vue
    index.ts              # Export public components

  callbar/
    assets/               # Feature-specific assets
    components/           # Internal callbar components
    state.js              # Feature state management
    utils/                # Feature utilities
    index.ts
```

**Decision criteria:**

- ✅ Use `features/` if component name includes domain (InboxList, CallbarOverlay)
- ✅ Use `features/` if component uses domain-specific Pinia stores
- ✅ Use `features/` if component has business logic for that feature
- ❌ Don't use `features/` for generic UI patterns

---

## ui/ Directory

**Purpose**: Truly reusable UI patterns used across multiple features (Example project's design system extensions)

**When to use:**

- Truly reusable across features
- Generic UI pattern (resizable panels, rich text, mode islands)
- No business logic, just presentation + interaction
- Could be extracted to a shared component library

**Examples:**

- `ui/resizable/` - Resizable panels system
- `ui/richtext/` - Rich text editor
- `ui/mode-island/` - Floating mode indicator
- `ui/segmented-control/` - Tab-like control
- `ui/theme-chip-selector/` - Theme selection chips
- `ui/user-hovercard/` - Reusable user info popover

**Structure:**

```bash
ui/
  resizable/
    ResizableGroup.vue
    ResizablePanel.vue
    ResizableHandle.vue
    index.ts              # Export all
    README.md             # Usage documentation

  mode-island/
    ModeIsland.vue
    README.md
```

**Decision criteria:**

- ✅ Use `ui/` if used in 3+ different features
- ✅ Use `ui/` if component is a generic pattern
- ✅ Use `ui/` if component has no domain knowledge
- ✅ Use `ui/` if component could work in any app

---

## layout/ Directory

**Purpose**: App-level structural components that define the application frame

**When to use:**

- App-level structural component
- Wraps entire pages/views
- Manages global layout concerns
- Used by router/views

**Examples:**

- `layout/TopBar.vue` - Global app header
- `layout/LeftSidebar.vue` - Main navigation sidebar
- `layout/RightSidebar.vue` - Contextual sidebar
- `layout/ContentArea.vue` - Main content wrapper
- `layout/PanelArea.vue` - Panel container
- `layout/AppLoader.vue` - App initialization UI

**Structure:**

```bash
layout/
  TopBar.vue
  LeftSidebar.vue
  RightSidebar.vue
  ContentArea.vue
  PanelArea.vue
  AppLoader.vue
```

**Decision criteria:**

- ✅ Use `layout/` if component is part of the app shell
- ✅ Use `layout/` if component wraps entire views
- ✅ Use `layout/` if component manages global layout state

---

## Special Directories

### recipes/ Directory

**Purpose**: Dialtone recipe implementations (from Dialtone's recipe system)

**When to use:**

- Implementing a Dialtone recipe pattern
- Following Dialtone's specific component composition examples

**Keep as-is** - Already well-organized

### dev-tools/ Directory

**Purpose**: Development and debugging utilities

**Examples:**

- Debug panels
- Data inspectors
- Performance monitors

**Keep as-is** - Development utilities

### examples/ Directory

**Purpose**: Example/demo components for documentation or testing

**Keep as-is** - Demo/example code

---

## Feature Directory Structure (Detailed)

### Complete Feature Example (Example project Inbox)

Based on actual Beacon `features/inbox/` structure:

```bash
features/
  inbox/
    InboxList.vue              # Main list component
    InboxListItem.vue          # List item component
    InboxDetailHeader.vue      # Detail view header
    InboxDetailFooter.vue      # Detail view footer
    InboxDetailFeed.vue        # Message feed
    InboxFilters.vue           # Filter UI
    InboxFilterGroup.vue       # Filter grouping
    InboxMessageDetails.vue    # Message detail view
    index.ts                   # Public exports

  callbar/                     # More complex feature
    assets/                    # Feature-specific assets (icons, sounds)
    components/                # Internal components
      CallbarButton.vue
      CallbarControls.vue
    state.js                   # Feature state (Pinia or reactive state)
    utils/                     # Feature utilities
      callDuration.ts
      callFormatting.ts
    index.ts                   # Public exports
```

### Feature Structure Guidelines

#### Simple Features (5-10 components)

**Flat structure** - All `.vue` files at root of feature folder:

```bash
features/
  inbox/
    InboxList.vue
    InboxListItem.vue
    InboxFilters.vue
    index.ts
```

#### Complex Features (10+ components)

**Subdirectories** - Organize by responsibility:

```bash
features/
  messages/
    components/            # Internal components
      MessageRow.vue
      MessageActions.vue
    composables/           # Feature-specific composables
      useMessageActions.ts
      useMessageFormatting.ts
    utils/                 # Utility functions
      messageHelpers.ts
    types/                 # TypeScript types
      index.ts
    index.ts              # Public exports
```

### Subdirectory Guidelines

#### composables/ Directory

**Purpose**: Vue composables specific to the feature

**Naming:**

- `use` prefix (camelCase)
- Descriptive of what they do

**Examples:**

```typescript
// features/messages/composables/useMessageActions.ts
import { ref } from 'vue';
import { useDataSyncAdapter } from '@/adapters/dataSyncAdapter';

export function useMessageActions(conversationId: string) {
  const { updateMessage } = useDataSyncAdapter();
  const isDeleting = ref(false);

  const deleteMessage = async (messageId: string) => {
    isDeleting.value = true;
    await updateMessage(messageId, { deleted: true });
    isDeleting.value = false;
  };

  return {
    isDeleting,
    deleteMessage,
  };
}
```

**Common composables:**

```bash
composables/
  useMessageActions.ts      # Actions (edit, delete, react)
  useMessageFormatting.ts   # Display formatting
  useMessageFilters.ts      # Filtering/search logic
  useInboxData.ts           # Data fetching
```

#### components/ Directory

**Purpose**: Internal feature-specific components

**Organization:**

- Use subdirectory when feature has many internal components
- Keep flat if only a few components

**Examples:**

```bash
features/
  callbar/
    components/              # Subdirectory for internal components
      CallbarButton.vue
      CallbarControls.vue
      CallbarTimer.vue
```

#### utils/ Directory

**Purpose**: Utility functions specific to the feature

**Examples:**

```typescript
// features/callbar/utils/callDuration.ts
export function formatCallDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
```

**Common utils:**

```bash
utils/
  messageHelpers.ts         # General utilities
  validation.ts             # Validation logic
  formatting.ts             # Data formatting
  constants.ts              # Feature constants
```

#### types/ Directory

**Purpose**: TypeScript types and interfaces

**Files:**

```typescript
// features/inbox/types/index.ts
export interface InboxMessage {
  id: string;
  sender_id: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface InboxFilter {
  status: 'unread' | 'all' | 'archived';
  dateRange?: { start: string; end: string };
}
```

**Organization:**

```bash
types/
  index.ts                  # Main types, exported
  internal.ts               # Internal types (not exported)
```

#### assets/ Directory

**Purpose**: Feature-specific assets (images, icons, sounds)

**Examples:**

```bash
features/
  callbar/
    assets/
      call-ring.mp3         # Call ringtone
      icons/                # Feature-specific icons
        mute-icon.svg
```

**Note:** Use only for feature-specific assets. Global assets go in `/src/assets/`

---

## Import Aliases (Vite Configuration)

### Available Aliases

From `vite.config.ts` lines 180-185:

| Alias         | Resolves To      | Use For                        |
| ------------- | ---------------- | ------------------------------ |
| `@/`          | `src/`           | Absolute imports from src root |
| `~types`      | `src/types`      | Shared TypeScript types        |
| `~components` | `src/components` | Reusable components            |
| `~features`   | `src/features`   | Feature imports                |

### Usage Examples

```typescript
// ✅ PREFERRED - Use aliases for absolute imports
import { apiClient } from '@/lib/apiClient';
import { SuspenseLoader } from '~components/SuspenseLoader';
import { postApi } from '~features/posts/api/postApi';
import type { User } from '~types/user';

// ❌ AVOID - Relative paths from deep nesting
import { apiClient } from '../../../lib/apiClient';
import { SuspenseLoader } from '../../../components/SuspenseLoader';
```

### When to Use Which Alias

**@/ (General)**:

- Lib utilities: `@/lib/apiClient`
- Hooks: `@/hooks/useAuth`
- Config: `@/config/theme`
- Shared services: `@/services/authService`

**~types (Type Imports)**:

```typescript
import type { Post } from '~types/post';
import type { User, UserRole } from '~types/user';
```

**~components (Reusable Components)**:

```typescript
import { SuspenseLoader } from '~components/SuspenseLoader';
import { CustomAppBar } from '~components/CustomAppBar';
import { ErrorBoundary } from '~components/ErrorBoundary';
```

**~features (Feature Imports)**:

```typescript
import { postApi } from '~features/posts/api/postApi';
import { useAuth } from '~features/auth/hooks/useAuth';
```

---

## File Naming Conventions

### Components

**Pattern**: PascalCase with `.vue` extension

```bash
MyComponent.vue
MessageFeed.vue
InboxList.vue
```

**Avoid:**

- camelCase: `myComponent.vue` ❌
- kebab-case: `my-component.vue` ❌
- All caps: `MYCOMPONENT.vue` ❌

### Hooks

**Pattern**: camelCase with `use` prefix, `.ts` extension

```bash
useMyFeature.ts
useSuspensePost.ts
useAuth.ts
useGridLayout.ts
```

### API Services

**Pattern**: camelCase with `Api` suffix, `.ts` extension

```bash
myFeatureApi.ts
postApi.ts
userApi.ts
```

### Helpers/Utilities

**Pattern**: camelCase with descriptive name, `.ts` extension

```bash
myFeatureHelpers.ts
validation.ts
transblogers.ts
constants.ts
```

### Types

**Pattern**: camelCase, `index.ts` or descriptive name

```bash
types/index.ts
types/post.ts
types/user.ts
```

---

## When to Create a New Feature

### Create New Feature When:

- Multiple related components (>3)
- Has own API endpoints
- Domain-specific logic
- Will grow over time
- Reused across multiple routes

**Example:** `features/posts/`

- 20+ components
- Own API service
- Complex state management
- Used in multiple routes

### Add to Existing Feature When:

- Related to existing feature
- Shares same API
- Logically grouped
- Extends existing functionality

**Example:** Adding export dialog to posts feature

### Create Reusable Component When:

- Used across 3+ features
- Generic, no domain logic
- Pure presentation
- Shared pattern

**Example:** `components/SuspenseLoader/`

---

## Import Organization

### Import Order (Recommended)

```typescript
// 1. Vue and Vue-related
import { ref, computed, onMounted, defineComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// 2. Third-party libraries (alphabetical)
import { DtButton, DtCard, DtStack } from '@dialpad/dialtone/vue3';
import { DtIconPhone, DtIconSettings } from '@dialpad/dialtone-icons/vue3';
import { z } from 'zod';
import { ulid } from 'ulid';

// 3. Alias imports (@ prefix)
import { cache } from '@/services/cacheService';
import { useAuth } from '@composables/auth/useAuth';
import { useNotification } from '@composables/ui/useNotification';
import { useDataStore } from '@store/data-store';
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';

// 4. Type imports (grouped)
import type { Message } from '@types/message';
import type { Conversation } from '@types/conversation';

// 5. Relative imports (same feature)
import MessageItem from './MessageItem.vue';
import { useMessageActions } from '../composables/useMessageActions';
import { formatTimestamp } from '../utils/formatting';
```

**Use single quotes** for all imports (project standard)

---

## Public API Pattern

### feature/index.ts

Export public API from feature for clean imports:

```typescript
// features/my-feature/index.ts

// Export main components
export { MyFeatureMain } from './components/MyFeatureMain';
export { MyFeatureHeader } from './components/MyFeatureHeader';

// Export hooks
export { useMyFeature } from './hooks/useMyFeature';
export { useSuspenseMyFeature } from './hooks/useSuspenseMyFeature';

// Export API
export { myFeatureApi } from './api/myFeatureApi';

// Export types
export type { MyFeatureData, MyFeatureConfig } from './types';
```

**Usage:**

```typescript
// ✅ Clean import from feature index
import { MyFeatureMain, useMyFeature } from '~features/my-feature';

// ❌ Avoid deep imports (but OK if needed)
import { MyFeatureMain } from '~features/my-feature/components/MyFeatureMain';
```

---

## Directory Structure Visualization

```bash
src/
├── features/                    # Domain-specific features
│   ├── posts/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── helpers/
│   │   ├── types/
│   │   └── index.ts
│   ├── blogs/
│   └── auth/
│
├── components/                  # Reusable components
│   ├── SuspenseLoader/
│   ├── CustomAppBar/
│   ├── ErrorBoundary/
│   └── LoadingOverlay/
│
├── router/                      # Vue Router configuration
│   ├── index.ts
│   ├── guards/
│   │   ├── auth.ts
│   │   └── permissions.ts
│   └── routes/
│
├── composables/                 # Shared composables
│   ├── useAuth.ts
│   ├── useNotification.ts
│   └── useDebounce.ts
│
├── lib/                         # Shared utilities
│   ├── apiClient.ts
│   └── utils.ts
│
├── types/                       # Shared TypeScript types
│   ├── user.ts
│   ├── post.ts
│   └── common.ts
│
├── config/                      # Configuration
│   └── theme.ts
│
└── App.tsx                      # Root component
```

---

## Summary

**Key Principles:**

1. **features/** for domain-specific feature components
2. **ui/** for reusable UI patterns
3. **layout/** for app-level structural components
4. Use subdirectories when needed: components/, composables/, utils/, types/, assets/
5. Import alias: `@/` resolves to `src/`
6. Consistent naming: PascalCase components (`.vue` files), camelCase utilities
7. Export public API from feature index.ts

---

## Current Migration Status

⚠️ **Beacon is currently in transition to this hybrid structure.**

**Current state:**

- 30 loose `.vue` files at `/src/components/` root (older pattern)
- 21 subdirectories with mixed organizational strategies
- Some features already grouped (inbox, callbar, workbench)
- Some UI patterns already grouped (resizable, mode-island)

**Migration plan:** See `/docs/plans/component-organization-migration-plan.md`

**For new components:**

- ✅ Use the hybrid structure (features/, ui/, layout/)
- ✅ Follow the decision criteria above
- ✅ Create `index.ts` exports for features

**For existing components:**

- ⏳ Gradual migration planned (see migration plan)
- ✅ OK to reference existing locations until migration
- ✅ Update when making significant changes to a component

**See Also:**

- [component-patterns.md](component-patterns.md) - Vue component structure
- [complete-examples.md](complete-examples.md) - Full feature examples
