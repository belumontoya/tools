# Styling Guide

## Table of Contents

- [Core Principles](#core-principles)
- [Dialtone Design System](#dialtone-design-system)
- [Component Styling](#component-styling)
- [LESS Configuration](#less-configuration)
- [Custom CSS Classes](#custom-css-classes)
- [Responsive Design](#responsive-design)
- [Theme System](#theme-system)
- [Scrolling Patterns](#scrolling-patterns)
- [Common Components](#common-components)
- [Best Practices](#best-practices)
- [Common Pitfalls](#common-pitfalls)

## Core Principles

### Dialtone-First Approach

- **Use Dialtone components**: Always prefer Dialtone components over custom implementations
- **Utility classes**: Use Dialtone utility classes for spacing, colors, typography
- **CSS variables**: Leverage Dialtone CSS variables for theming
- **Custom prefix**: Use `beacon-` prefix for all custom classes

### NO Raw Media Queries

```vue
<!-- ❌ WRONG - Never use @media directly -->
<style lang="less" scoped>
@media (min-width: 768px) {
  .my-class {
  }
}
</style>

<!-- ✅ CORRECT - Use responsive composables -->
<script setup lang="ts">
import { useResponsiveClasses } from '@composables/ui/useResponsiveClasses';

const { isDesktop, isMobile } = useResponsiveClasses();
</script>
```

## Dialtone Design System

### Import Dialtone Components

```typescript
// Vue 3 components
import {
  DtButton,
  DtCard,
  DtStack,
  DtInput,
  DtModal,
  DtSkeleton, // Note: No DtSpinner exists!
  DtNotice,
  DtTooltip,
} from '@dialpad/dialtone/vue3';

// Icons
import { DtIconPhone, DtIconVideo, DtIconUsers, DtIconSettings } from '@dialpad/dialtone-icons/vue3';
```

### CSS Variables

```vue
<style lang="less" scoped>
.beacon-component {
  // Colors
  color: var(--dt-color-foreground-primary);
  background: var(--dt-color-surface-primary);
  border-color: var(--dt-color-border-subtle);

  // Spacing
  padding: var(--dt-space-500); // 20px
  margin: var(--dt-space-400); // 16px
  gap: var(--dt-space-300); // 12px

  // Typography
  font-size: var(--dt-font-size-200); // base/medium size
  line-height: var(--dt-font-line-height-200);
  font-weight: var(--dt-font-weight-medium);

  // Borders
  border-radius: var(--dt-size-radius-400);
  border-width: var(--dt-size-border-100);
}
</style>
```

### Color Tokens: Semantic vs Palette

**⚠️ CRITICAL**: Always prefer semantic color tokens over palette colors!

#### Use Semantic Tokens (Default Approach)

```less
// ✅ CORRECT - Semantic tokens adapt to themes/modes
.beacon-component {
  color: var(--dt-color-foreground-primary); // Primary text
  background: var(--dt-color-surface-primary); // Primary background
  border: 1px solid var(--dt-color-border-subtle); // Subtle borders

  &--secondary {
    color: var(--dt-color-foreground-secondary); // Secondary text
    background: var(--dt-color-surface-secondary); // Secondary background
  }

  &--error {
    color: var(--dt-color-foreground-critical); // Error text
    background: var(--dt-color-surface-critical); // Error background
    border-color: var(--dt-color-border-critical); // Error border
  }
}
```

#### When to Use Palette Colors (Exception Cases)

```less
// ⚠️ USE SPARINGLY - Only when semantic tokens don't work
.beacon-custom-accent {
  // Example: Brand-specific accent that has no semantic equivalent
  border-left: 3px solid var(--dt-color-purple-500);

  // Example: Custom gradient or special effect
  background: linear-gradient(var(--dt-color-purple-100), var(--dt-color-purple-200));
}

// ❌ WRONG - Using palette when semantic exists
.beacon-error {
  color: var(--dt-color-red-600); // Use --dt-color-foreground-critical instead
}
```

#### Why Semantic Tokens?

- **Theme Adaptability**: Automatically adjust for light/dark modes
- **Consistency**: Maintain design system coherence
- **Accessibility**: Ensure proper contrast ratios
- **Maintainability**: Easier to update globally

### Utility Classes

**⚠️ IMPORTANT**: Dialtone utility classes use the `d-` prefix, NOT `dt-` prefix!

- Utility classes: `d-` prefix (e.g., `d-p16`, `d-fc-primary`)
- CSS variables: `--dt-` prefix (e.g., `--dt-color-primary`)
- Vue components: `Dt` prefix (e.g., `DtButton`, `DtCard`)

```vue
<template>
  <!-- Spacing utilities (d- prefix with pixel values) -->
  <div class="d-pt16 d-pb8">       <!-- padding-top: 16px, padding-bottom: 8px -->
  <div class="d-m8">                <!-- margin: 8px -->
  <div class="d-px24">              <!-- padding-left: 24px, padding-right: 24px -->

  <!-- Typography utilities -->
  <p class="d-fc-primary">          <!-- font color primary -->
  <p class="d-fs14 d-fw-bold">      <!-- font-size: 14px, font-weight: bold -->
  <p class="d-tt-uppercase">        <!-- text-transform: uppercase -->

  <!-- Display utilities -->
  <div class="d-d-flex d-ai-center">        <!-- display: flex, align-items: center -->
  <div class="d-d-block">                   <!-- display: block -->
  <div class="d-jc-space-between">          <!-- justify-content: space-between -->
  <div class="d-fd-column">                 <!-- flex-direction: column -->

  <!-- Size utilities -->
  <div class="d-w100p d-h100">              <!-- width: 100%, height: 100px -->
  <div class="d-wmx264">                    <!-- max-width: 264px -->

  <!-- Text alignment -->
  <div class="d-ta-center">                 <!-- text-align: center -->
  <div class="d-ta-right">                  <!-- text-align: right -->

  <!-- Background and borders -->
  <div class="d-bgc-primary">               <!-- background-color: primary -->
  <div class="d-bc-default">                <!-- border-color: default -->
  <div class="d-bar4">                      <!-- border-radius: 4px -->

  <!-- Position utilities -->
  <div class="d-ps-relative">               <!-- position: relative -->
  <div class="d-ps-absolute">               <!-- position: absolute -->

  <!-- Opacity and visibility -->
  <div class="d-o50">                       <!-- opacity: 0.5 -->
  <div class="d-v-hidden">                  <!-- visibility: hidden -->
</template>
```

## Component Styling

### Scoped Styles with LESS

```vue
<template>
  <div class="beacon-feed-item">
    <header class="beacon-feed-item__header">
      <h3 class="beacon-feed-item__title">{{ title }}</h3>
    </header>
    <div class="beacon-feed-item__content">
      {{ content }}
    </div>
  </div>
</template>

<style lang="less" scoped>
.beacon-feed-item {
  padding: var(--dt-space-400);
  background: var(--dt-color-surface-secondary);
  border-radius: var(--dt-size-radius-300);

  &__header {
    display: flex;
    align-items: center;
    margin-bottom: var(--dt-space-300);
    border-bottom: 1px solid var(--dt-color-border-subtle);
  }

  &__title {
    color: var(--dt-color-foreground-primary);
    font-size: var(--dt-font-size-300); // large size
    font-weight: var(--dt-font-weight-bold);
  }

  &__content {
    color: var(--dt-color-foreground-secondary);
    line-height: var(--dt-font-line-height-200);
  }

  // Hover state
  &:hover {
    background: var(--dt-color-surface-secondary-opaque);
  }

  // Nested selectors
  &.is-active {
    border: 2px solid var(--dt-color-border-brand-strong);

    .beacon-feed-item__title {
      color: var(--dt-color-link-primary);
    }
  }
}
</style>
```

## LESS Configuration

### Project Configuration

```javascript
// vite.config.js
css: {
  preprocessorOptions: {
    less: {
      math: 'strict',     // Require parentheses for math
      noIeCompat: true,   // Don't generate IE fallbacks
    },
  },
}
```

### LESS Features

```less
// Variables
@beacon-sidebar-width: 280px;
@beacon-header-height: 64px;

// Mixins
.beacon-truncate() {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// Usage
.beacon-title {
  .beacon-truncate();
  max-width: 200px;
}

// Nesting with &
.beacon-card {
  padding: var(--dt-space-400);

  &__header {
    // Compiles to .beacon-card__header
  }

  &:hover {
    // Compiles to .beacon-card:hover
  }

  &.is-selected {
    // Compiles to .beacon-card.is-selected
  }
}
```

## Custom CSS Classes

### Naming Convention

**ALWAYS use `beacon-` prefix for custom classes:**

```vue
<template>
  <!-- ✅ CORRECT -->
  <div class="beacon-sidebar">
    <div class="beacon-sidebar__header">
    <div class="beacon-sidebar__content">
  </div>

  <!-- ❌ WRONG - No prefix -->
  <div class="sidebar">
    <div class="header">
</template>

<style lang="less" scoped>
// ✅ CORRECT
.beacon-sidebar {
  // styles
}

// ❌ WRONG (unless it's dp3- which was old convention)
.sidebar {
  // styles
}
</style>
```

### BEM Methodology

```less
// Block
.beacon-message {
  // Element (use __)
  &__header {
    // .beacon-message__header
  }

  &__body {
    // .beacon-message__body
  }

  // Modifier (use --)
  &--urgent {
    // .beacon-message--urgent
  }

  &--unread {
    // .beacon-message--unread
  }
}
```

## Responsive Design

### Responsive Composables

```typescript
// Use composables instead of media queries
import { useResponsiveClasses } from '@composables/ui/useResponsiveClasses';
import { useContainerBreakpoints } from '@composables/ui/useContainerBreakpoints';

export default {
  setup() {
    const { isMobile, isTablet, isDesktop } = useResponsiveClasses();
    const { containerWidth } = useContainerBreakpoints();

    const layoutClass = computed(() => {
      if (isMobile.value) return 'beacon-layout--mobile';
      if (isTablet.value) return 'beacon-layout--tablet';
      return 'beacon-layout--desktop';
    });

    return { layoutClass };
  },
};
```

### Container Queries

```vue
<template>
  <div class="beacon-container" ref="containerRef">
    <div :class="contentClass">
      <!-- Content adapts to container size -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { useContainerBreakpoints } from '@composables/ui/useContainerBreakpoints';

const containerRef = ref();
const { isContainerSmall, isContainerLarge } = useContainerBreakpoints(containerRef);

const contentClass = computed(() => {
  if (isContainerSmall.value) return 'beacon-content--compact';
  if (isContainerLarge.value) return 'beacon-content--expanded';
  return 'beacon-content--normal';
});
</script>
```

## Theme System

### Theme Variables

```less
// Access theme variables
.beacon-themed-component {
  // Colors from theme
  background: var(--dt-color-surface-primary);
  color: var(--dt-color-foreground-primary);

  // Dark mode automatically handled
  @media (prefers-color-scheme: dark) {
    // Dialtone variables auto-adjust
  }
}
```

### Custom Theme Properties

```typescript
// Using theme composable
import { useTheme } from '@composables/theme/useTheme';

const { currentTheme, isDarkMode, windowGradientEnabled } = useTheme();

// Apply theme-specific styles
const themeStyles = computed(() => ({
  '--beacon-accent': currentTheme.value.accent,
  '--beacon-gradient': windowGradientEnabled.value ? currentTheme.value.gradient : 'none',
}));
```

## Scrolling Patterns

### CRITICAL Distinction

**Two different scrolling solutions for different use cases:**

#### 1. Custom Scrollbars (`v-dt-scrollbar`)

- **Use for**: Lists with <1,000 items
- **Purpose**: Pretty overlay scrollbars
- **Requirement**: Parent must have ONE child only

```vue
<!-- ✅ CORRECT - One child wrapper -->
<div v-dt-scrollbar class="beacon-scroll-container">
  <div> <!-- Single child wrapper -->
    <MyComponent />
    <AnotherComponent />
  </div>
</div>

<!-- ❌ WRONG - Multiple children -->
<div v-dt-scrollbar>
  <MyComponent />    <!-- Multiple children will break -->
  <AnotherComponent />
</div>
```

#### 2. Virtual Scrolling (`DtScroller`)

- **Use for**: Lists with 1,000+ items
- **Purpose**: Performance optimization
- **Requirement**: Fixed dimensions (no percentages)

```vue
<template>
  <DtScroller :items="largeDataSet" :item-height="60" :height="400" v-slot="{ item }">
    <div class="beacon-list-item">
      {{ item.name }}
    </div>
  </DtScroller>
</template>

<style lang="less" scoped>
.beacon-list-item {
  height: 60px; // Must match item-height
  padding: var(--dt-space-300);
}
</style>
```

## Common Components

### DtStack Component

**IMPORTANT: Default direction is `column`!**

```vue
<!-- ✅ CORRECT - No direction needed for column -->
<DtStack gap="400">
  <div>Item 1</div>
  <div>Item 2</div>
</DtStack>

<!-- ✅ CORRECT - Explicit row direction -->
<DtStack direction="row" gap="300">
  <div>Left</div>
  <div>Right</div>
</DtStack>

<!-- ❌ WRONG - Redundant column specification -->
<DtStack direction="column" gap="400">
  <div>Item 1</div>
</DtStack>
```

**Stack can render as different elements:**

```vue
<DtStack as="main" gap="500">
  <!-- Renders as <main> -->
</DtStack>

<DtStack as="header" direction="row">
  <!-- Renders as <header> -->
</DtStack>
```

### Loading States

**NO DtSpinner exists - Use DtSkeleton!**

```vue
<!-- ❌ WRONG - DtSpinner doesn't exist -->
<DtSpinner />

<!-- ✅ CORRECT - Use DtSkeleton -->
<template>
  <div v-if="isLoading">
    <DtSkeleton />
    <DtSkeleton type="text" :lines="3" />
  </div>
</template>
```

### Common Dialtone Components

```vue
<template>
  <!-- Buttons -->
  <DtButton variant="primary" size="medium"> Click me </DtButton>

  <!-- Cards -->
  <DtCard padding="400">
    <template #header>
      <h3>Card Title</h3>
    </template>
    <p>Card content</p>
  </DtCard>

  <!-- Notices -->
  <DtNotice kind="error"> Error message here </DtNotice>

  <!-- Modals -->
  <DtModal v-model="isOpen" size="medium">
    <template #header> Modal Title </template>
    <template #content> Modal content </template>
  </DtModal>
</template>
```

## Best Practices

### 1. Use Dialtone Components First

```vue
<!-- ✅ GOOD - Use Dialtone component -->
<DtButton @click="handleClick" variant="primary">
  Submit
</DtButton>

<!-- ❌ BAD - Custom button -->
<button class="beacon-button" @click="handleClick">
  Submit
</button>
```

### 2. Leverage CSS Variables

```less
// ✅ GOOD - Use Dialtone variables
.beacon-panel {
  padding: var(--dt-space-500);
  background: var(--dt-color-surface-secondary);
  border-radius: var(--dt-size-radius-400);
}

// ❌ BAD - Hard-coded values
.beacon-panel {
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}
```

### 3. Consistent Spacing

```less
// Use Dialtone spacing scale (in rem, base 10px)
--dt-space-0: 0rem // 0px
  --dt-space-50: 0.05rem // 0.5px
  --dt-space-100: 0.1rem // 1px
  --dt-space-200: 0.2rem // 2px
  --dt-space-300: 0.4rem // 4px
  --dt-space-350: 0.6rem // 6px
  --dt-space-400: 0.8rem // 8px
  --dt-space-450: 1.2rem // 12px
  --dt-space-500: 1.6rem // 16px
  --dt-space-525: 2rem // 20px
  --dt-space-550: 2.4rem // 24px
  --dt-space-600: 3.2rem // 32px
  --dt-space-650: 4.8rem // 48px
  --dt-space-700: 6.4rem // 64px
  --dt-space-800: 12.8rem // 128px
  ; // ... and more up to 1200
```

### 4. Scoped Styles

```vue
<!-- Always use scoped to prevent style leakage -->
<style lang="less" scoped>
.beacon-component {
  // Styles only apply to this component
}
</style>
```

### 5. Semantic Class Names

```less
// ✅ GOOD - Descriptive names
.beacon-message-header {
}
.beacon-sidebar-navigation {
}
.beacon-feed-item--unread {
}

// ❌ BAD - Generic names
.header {
}
.nav {
}
.item {
}
```

## Common Pitfalls

### 1. Wrong Prefix

```less
// ❌ WRONG - No prefix or wrong prefix
.sidebar {
}
.dp-sidebar {
}

// ✅ CORRECT - beacon- prefix (or dp3- for legacy)
.beacon-sidebar {
}
.dp3-sidebar {
} // Old convention, still valid
```

### 2. Using DtSpinner

```vue
<!-- ❌ WRONG - DtSpinner doesn't exist -->
<DtSpinner v-if="loading" />

<!-- ✅ CORRECT - Use DtSkeleton -->
<DtSkeleton v-if="loading" />
```

### 3. Raw Media Queries

```less
// ❌ WRONG - Direct media query
@media (min-width: 768px) {
  .beacon-sidebar {
    width: 280px;
  }
}

// ✅ CORRECT - Use responsive composables
// In script:
const { isDesktop } = useResponsiveClasses();
const sidebarClass = computed(() =>
  isDesktop.value ? 'beacon-sidebar--desktop' : 'beacon-sidebar--mobile'
);
```

### 4. Forgetting Stack Defaults

```vue
<!-- ❌ WRONG - Unnecessary direction -->
<DtStack direction="column"></DtStack>
```

### 5. Multiple Children in v-dt-scrollbar

```vue
<!-- ❌ WRONG - Multiple direct children -->
<div v-dt-scrollbar>
  <ComponentA />
  <ComponentB />
</div>

<!-- ✅ CORRECT - Single wrapper -->
<div v-dt-scrollbar>
  <div>
    <ComponentA />
    <ComponentB />
  </div>
</div>
```

## Component Styling Example

```vue
<template>
  <div class="beacon-user-message">
    <DtStack direction="row" gap="300">
      <ContactAvatar :user="sender" size="small" />

      <DtStack gap="200" class="beacon-user-message__content">
        <div class="beacon-user-message__header">
          <span class="beacon-user-message__name">{{ sender.name }}</span>
          <span class="beacon-user-message__time">{{ formatTime(timestamp) }}</span>
        </div>

        <div class="beacon-user-message__body">
          {{ message }}
        </div>

        <div v-if="reactions.length" class="beacon-user-message__reactions">
          <DtChip v-for="reaction in reactions" :key="reaction.emoji">
            {{ reaction.emoji }} {{ reaction.count }}
          </DtChip>
        </div>
      </DtStack>
    </DtStack>
  </div>
</template>

<style lang="less" scoped>
.beacon-user-message {
  padding: var(--dt-space-400);
  border-radius: var(--dt-size-radius-300);
  transition: background-color 0.2s;

  &:hover {
    background: var(--dt-color-surface-secondary);
  }

  &__content {
    flex: 1;
    min-width: 0; // Prevent flex overflow
  }

  &__header {
    display: flex;
    align-items: baseline;
    gap: var(--dt-space-200);
  }

  &__name {
    font-weight: var(--dt-font-weight-bold);
    color: var(--dt-color-foreground-primary);
  }

  &__time {
    font-size: var(--dt-font-size-100); // small size
    color: var(--dt-color-foreground-tertiary);
  }

  &__body {
    color: var(--dt-color-foreground-secondary);
    line-height: var(--dt-font-line-height-200);
    word-wrap: break-word;
  }

  &__reactions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--dt-space-200);
    margin-top: var(--dt-space-200);
  }

  // State modifiers
  &--unread {
    background: var(--dt-color-surface-info-opaque);

    .beacon-user-message__body {
      font-weight: var(--dt-font-weight-medium);
    }
  }

  &--mentioned {
    // Example: Using palette color when no semantic equivalent exists
    // Mentions require a specific brand accent that stands out
    border-left: 3px solid var(--dt-color-purple-500);
    padding-left: calc(var(--dt-space-400) - 3px);
  }
}
</style>
```

## Related Resources

- [Component Patterns](component-patterns.md) - Vue component structure
- [Performance Guide](performance.md) - Optimization techniques
- [Theme System Documentation](/docs/theme-system.md) - Complete theme guide
- [Dialtone Documentation](https://dialtone.dialpad.com) - Official Dialtone docs
