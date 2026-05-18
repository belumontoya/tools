---
description: Generate comprehensive tests for components, composables, or utilities
argument-hint: 'Path to file needing tests - e.g., src/components/ui/Button.vue'
---

## Parse Target File

Target: $ARGUMENTS

First, analyze the target file to understand what needs testing:

1. Identify file type: Vue component, composable, utility, or store
2. Read the file to understand its structure
3. Identify testable elements:
   - Props, emits, slots (components)
   - Return values, side effects (composables)
   - Functions, edge cases (utilities)
   - State, getters, actions (stores)

## Generate Test File

Based on the file type and content, generate appropriate tests:

### For Vue Components

Create comprehensive component tests:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import {ComponentName} from '{path-to-component}';

describe('{ComponentName}', () => {
  let wrapper: VueWrapper;

  beforeEach(() => {
    wrapper?.unmount();
  });

  describe('Rendering', () => {
    it('renders with default props', () => {
      wrapper = mount({ComponentName});

      expect(wrapper.exists()).toBe(true);
      expect(wrapper.classes()).toContain('beacon-{component-name}');
    });

    it('renders with custom class', () => {
      wrapper = mount({ComponentName}, {
        props: {
          class: 'custom-class'
        }
      });

      expect(wrapper.classes()).toContain('custom-class');
    });

    it('renders slot content', () => {
      wrapper = mount({ComponentName}, {
        slots: {
          default: '<span>Test Content</span>'
        }
      });

      expect(wrapper.text()).toContain('Test Content');
    });
  });

  describe('Props', () => {
    it('accepts and applies {propName} prop', async () => {
      wrapper = mount({ComponentName}, {
        props: {
          {propName}: {testValue}
        }
      });

      // Test prop effect
      expect(wrapper.{assertion}).toBe({expected});
    });

    it('validates prop types', () => {
      // Test invalid prop types throw warnings
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      wrapper = mount({ComponentName}, {
        props: {
          {propName}: 'invalid-type' // Should be number
        }
      });

      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe('Events', () => {
    it('emits {eventName} event when {action}', async () => {
      wrapper = mount({ComponentName});

      await wrapper.{trigger}('{event}');
      await nextTick();

      expect(wrapper.emitted()).toHaveProperty('{eventName}');
      expect(wrapper.emitted('{eventName}')?.[0]).toEqual([{expectedPayload}]);
    });

    it('does not emit event when disabled', async () => {
      wrapper = mount({ComponentName}, {
        props: {
          disabled: true
        }
      });

      await wrapper.trigger('click');

      expect(wrapper.emitted()).not.toHaveProperty('click');
    });
  });

  describe('Computed Properties', () => {
    it('computes {computedName} correctly', async () => {
      wrapper = mount({ComponentName}, {
        props: {
          {prop1}: value1,
          {prop2}: value2
        }
      });

      // Test computed property result
      expect(wrapper.vm.{computedName}).toBe({expected});
    });
  });

  describe('Methods', () => {
    it('{methodName} behaves correctly', async () => {
      wrapper = mount({ComponentName});

      const result = wrapper.vm.{methodName}({args});

      expect(result).toBe({expected});
    });
  });

  describe('Lifecycle', () => {
    it('performs setup on mount', () => {
      const spy = vi.fn();
      wrapper = mount({ComponentName}, {
        global: {
          mocks: {
            someMethod: spy
          }
        }
      });

      expect(spy).toHaveBeenCalled();
    });

    it('cleans up on unmount', () => {
      wrapper = mount({ComponentName});
      const spy = vi.fn();

      // Setup cleanup spy
      wrapper.unmount();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      wrapper = mount({ComponentName}, {
        props: {
          label: 'Test Label'
        }
      });

      expect(wrapper.attributes('aria-label')).toBe('Test Label');
      expect(wrapper.attributes('role')).toBe('button');
    });

    it('supports keyboard navigation', async () => {
      wrapper = mount({ComponentName});

      await wrapper.trigger('keydown', { key: 'Enter' });

      expect(wrapper.emitted()).toHaveProperty('select');
    });

    it('manages focus correctly', async () => {
      wrapper = mount({ComponentName});
      const element = wrapper.find('[tabindex]');

      expect(element.attributes('tabindex')).toBe('0');
    });
  });

  describe('Error Handling', () => {
    it('handles missing required props gracefully', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      wrapper = mount({ComponentName}, {
        props: {
          // Missing required prop
        }
      });

      expect(wrapper.text()).toContain('Error');
      spy.mockRestore();
    });

    it('handles error states', async () => {
      wrapper = mount({ComponentName}, {
        props: {
          error: new Error('Test error')
        }
      });

      expect(wrapper.find('.error').exists()).toBe(true);
      expect(wrapper.text()).toContain('Test error');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty data', () => {
      wrapper = mount({ComponentName}, {
        props: {
          items: []
        }
      });

      expect(wrapper.find('.empty-state').exists()).toBe(true);
    });

    it('handles very long content', () => {
      const longText = 'a'.repeat(1000);
      wrapper = mount({ComponentName}, {
        props: {
          text: longText
        }
      });

      expect(wrapper.find('.truncate').exists()).toBe(true);
    });
  });
});
```

### For Composables

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { use{ComposableName} } from '{path-to-composable}';

describe('use{ComposableName}', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initialization', () => {
    it('returns expected interface', () => {
      const result = use{ComposableName}();

      expect(result).toHaveProperty('{property1}');
      expect(result).toHaveProperty('{property2}');
      expect(result).toHaveProperty('{method1}');
    });

    it('initializes with default values', () => {
      const { {property1}, {property2} } = use{ComposableName}();

      expect({property1}.value).toBe({defaultValue1});
      expect({property2}.value).toBe({defaultValue2});
    });
  });

  describe('Reactive Behavior', () => {
    it('updates {property} reactively', async () => {
      const { {property}, {updateMethod} } = use{ComposableName}();

      expect({property}.value).toBe({initialValue});

      {updateMethod}({newValue});
      await nextTick();

      expect({property}.value).toBe({newValue});
    });

    it('computes derived values correctly', () => {
      const { {source}, {computed} } = use{ComposableName}();

      {source}.value = {testValue};

      expect({computed}.value).toBe({expectedComputed});
    });
  });

  describe('Methods', () => {
    it('{methodName} works correctly', async () => {
      const { {methodName} } = use{ComposableName}();

      const result = await {methodName}({args});

      expect(result).toEqual({expected});
    });

    it('handles errors in {methodName}', async () => {
      const { {methodName}, error } = use{ComposableName}();

      // Mock to throw error
      vi.mocked(someFunction).mockRejectedValue(new Error('Test error'));

      await {methodName}({args});

      expect(error.value?.message).toBe('Test error');
    });
  });

  describe('Side Effects', () => {
    it('triggers watchers correctly', async () => {
      const { {watchedValue}, {dependentValue} } = use{ComposableName}();

      {watchedValue}.value = {newValue};
      await nextTick();

      expect({dependentValue}.value).toBe({expected});
    });

    it('cleans up on scope disposal', () => {
      const { cleanup } = use{ComposableName}();
      const spy = vi.fn();

      cleanup();

      expect(spy).toHaveBeenCalled();
    });
  });
});
```

### For Utility Functions

```typescript
import { describe, it, expect } from 'vitest';
import { {functionName} } from '{path-to-util}';

describe('{functionName}', () => {
  describe('Basic Functionality', () => {
    it('returns correct result for valid input', () => {
      const result = {functionName}({validInput});
      expect(result).toBe({expected});
    });

    it('handles different input types', () => {
      expect({functionName}('string')).toBe({expected1});
      expect({functionName}(123)).toBe({expected2});
      expect({functionName}(null)).toBe({expected3});
    });
  });

  describe('Edge Cases', () => {
    it('handles empty input', () => {
      expect({functionName}('')).toBe({expected});
      expect({functionName}([])).toEqual([]);
      expect({functionName}({})).toEqual({});
    });

    it('handles null/undefined', () => {
      expect({functionName}(null)).toBe({expected});
      expect({functionName}(undefined)).toBe({expected});
    });

    it('handles large input', () => {
      const largeInput = new Array(10000).fill('test');
      const result = {functionName}(largeInput);

      expect(result).toHaveLength({expected});
    });
  });

  describe('Error Handling', () => {
    it('throws error for invalid input', () => {
      expect(() => {functionName}({invalidInput})).toThrow('Expected error message');
    });

    it('validates input types', () => {
      expect(() => {functionName}('not-a-number')).toThrow(TypeError);
    });
  });

  describe('Performance', () => {
    it('completes within reasonable time', () => {
      const start = performance.now();
      {functionName}({largeInput});
      const end = performance.now();

      expect(end - start).toBeLessThan(100); // 100ms threshold
    });
  });
});
```

### For Pinia Stores

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { use{StoreName} } from '{path-to-store}';

describe('{StoreName} Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe('State', () => {
    it('initializes with correct default state', () => {
      const store = use{StoreName}();

      expect(store.{property1}).toBe({defaultValue1});
      expect(store.{property2}).toEqual({defaultValue2});
    });
  });

  describe('Getters', () => {
    it('{getterName} computes correctly', () => {
      const store = use{StoreName}();
      store.{property} = {testValue};

      expect(store.{getterName}).toBe({expected});
    });
  });

  describe('Actions', () => {
    it('{actionName} updates state correctly', async () => {
      const store = use{StoreName}();

      await store.{actionName}({params});

      expect(store.{property}).toBe({expected});
    });

    it('handles errors in {actionName}', async () => {
      const store = use{StoreName}();

      await expect(store.{actionName}({invalidParams})).rejects.toThrow();
      expect(store.error).toBeDefined();
    });
  });
});
```

## Test Coverage Analysis

After generating tests, analyze coverage:

1. **Coverage Areas**:
   - Props coverage: All props tested
   - Methods coverage: All public methods tested
   - Events coverage: All emitted events tested
   - Error states: Error handling tested
   - Edge cases: Boundary conditions tested
   - Accessibility: ARIA and keyboard tested

2. **Missing Coverage**:
   - List any areas not covered
   - Suggest additional test cases
   - Note complex scenarios needing manual tests

## Output Summary

### 📋 Generated Tests

**File**: `{test-file-path}`

**Test Suites**: {count}
**Test Cases**: {count}

### ✅ Coverage Includes:

- Basic rendering
- Props validation
- Event emission
- Method behavior
- Error handling
- Edge cases
- Accessibility

### ⚠️ Additional Tests Recommended:

- List specific scenarios needing more tests
- Integration tests if applicable
- E2E tests for critical paths

### 🎯 Next Steps:

1. Review and adjust generated tests
2. Run tests to ensure they pass
3. Add specific edge cases
4. Check coverage report

## Important Notes

- Adjust test values to match actual component
- Add specific business logic tests
- Mock external dependencies
- Test both success and failure paths
- Include accessibility tests
- Consider snapshot tests for UI components
