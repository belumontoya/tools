---
description: Scaffold a new Vue component with TypeScript, tests, and proper structure
argument-hint: 'ComponentName [ui|feature|layout] - e.g., UserCard ui'
---

## Parse Arguments

Component Name: $ARGUMENTS

Parse the arguments to extract:

1. Component name (PascalCase)
2. Component type (ui/feature/layout) - default to 'ui' if not specified
3. Whether it's a complex component (if name contains multiple words beyond simple prefix)

## Component Generation Instructions

Based on the parsed arguments, create a new Vue component following Beacon's patterns:

### 1. Determine Component Details

- **Component Name**: Convert to PascalCase for component, kebab-case for files
- **Directory**:
  - `ui` → `/src/components/ui/{component-name}/`
  - `feature` → `/src/components/features/{component-name}/`
  - `layout` → `/src/components/layout/{component-name}/`
- **Complexity**: If the component name has 3+ words or explicitly mentions "complex", it needs a README

### 2. Check Dialtone Components

First, check if there's a relevant Dialtone component that should be used or extended:

- For ui components, check `@dialpad/dialtone/vue3` for similar components
- List any relevant Dialtone components that could be used
- Suggest composition patterns if extending Dialtone

### 3. Create Component File

Create `{ComponentName}.vue` with this structure:

```vue
<template>
  <div :class="rootClasses">
    <!-- Component template -->
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
// Import Dialtone components if relevant
// import { DtComponent } from '@dialpad/dialtone/vue3';

// Props interface
interface Props {
  // Add appropriate props based on component purpose
  id?: string;
  class?: string;
  // Add more as needed
}

// Emits interface
interface Emits {
  // Add events based on component purpose
  // e.g., 'update': [value: string]
  click: [event: MouseEvent];
}

const props = withDefaults(defineProps<Props>(), {
  // Add defaults
});

const emit = defineEmits<Emits>();

// Component state
// const internalState = ref();

// Computed properties
const rootClasses = computed(() => ['beacon-{component-name}', props.class]);

// Methods
// const handleAction = () => {
//   emit('click', event);
// };
</script>

<style lang="less" scoped>
@import '@/styles/variables';

.beacon-{component-name} {
  // Component styles
}
</style>
```

### 4. Create Test File

Create `{ComponentName}.test.ts` in `/tests/components/{type}/`:

```typescript
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { ComponentName } from '@/components/{type}/{component-name}/{ComponentName}.vue';

describe('{ComponentName}', () => {
  it('renders properly', () => {
    const wrapper = mount(
      { ComponentName },
      {
        props: {
          // Add test props
        },
      }
    );

    expect(wrapper.exists()).toBe(true);
    expect(wrapper.classes()).toContain('beacon-{component-name}');
  });

  it('emits click event', async () => {
    const wrapper = mount({ ComponentName });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeTruthy();
  });

  // Add more tests based on component functionality
});
```

### 5. Create README (if complex)

If the component is complex, create `README.md` in the component directory:

````markdown
# {ComponentName}

Brief description of the component's purpose and usage.

## Usage

\```vue
<{ComponentName}
:prop1="value"
@event1="handler"
/>
\```

## Props

| Prop  | Type   | Default | Description            |
| ----- | ------ | ------- | ---------------------- |
| id    | String | -       | Component identifier   |
| class | String | -       | Additional CSS classes |

## Events

| Event | Payload    | Description                       |
| ----- | ---------- | --------------------------------- |
| click | MouseEvent | Emitted when component is clicked |

## Slots

| Slot    | Props | Description       |
| ------- | ----- | ----------------- |
| default | -     | Main content slot |

## Examples

### Basic Usage

\```vue
<{ComponentName} id="example" />
\```

### With Custom Styling

\```vue
<{ComponentName} class="custom-class" />
\```

## Notes

- Add any implementation notes
- Performance considerations
- Accessibility features
````

### 6. Create Composable (if needed)

If the component needs shared logic, also create a composable:

- Create `/src/composables/{type}/use{ComponentName}.ts`
- Export reusable logic with TypeScript
- Return properly typed refs and methods

### 7. Update Exports (if needed)

If this is a reusable UI component, consider adding to barrel export:

- Update `/src/components/{type}/index.ts` if it exists

## Output Summary

After creating the component, provide a summary:

1. **Created Files**:
   - Component: `{path}/ComponentName.vue`
   - Test: `tests/components/{type}/ComponentName.test.ts`
   - README: `{path}/README.md` (if complex)

2. **Dialtone Components**: List any Dialtone components that could be used

3. **Next Steps**:
   - Implement component logic
   - Add specific props based on requirements
   - Enhance tests with edge cases
   - Add Storybook story (if applicable)

4. **Usage Example**:

   ```vue
   import {ComponentName} from '@/components/{type}/{component-name}/{ComponentName}.vue'; <{ComponentName} />
   ```

## Important Notes

- **NO `any` types**: Use `unknown` with type guards or specific interfaces
- **Follow Beacon patterns**: Check similar existing components
- **Use Composition API**: Always use `<script setup lang="ts">`
- **Include TypeScript**: All props, emits, and state must be typed
- **Accessibility**: Include proper ARIA labels and keyboard support
- **Responsive**: Consider mobile-first design
- **Testing**: Start with basic tests, expand based on complexity
