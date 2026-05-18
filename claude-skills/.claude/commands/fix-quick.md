---
description: Apply common quick fixes like formatting, linting, and import organization
argument-hint: "[eslint|types|imports|format|all] - defaults to 'all'"
model: flash
allowed-tools: Bash(pnpm:*), Bash(npx:*), Bash(eslint:*), Bash(prettier:*), Edit
---

## Parse Fix Type

Fix Type Requested: $ARGUMENTS

Determine which fix to apply:

- `eslint` - Fix ESLint issues
- `types` - Add missing TypeScript annotations
- `imports` - Organize imports
- `format` - Apply Prettier formatting
- `all` or empty - Apply all fixes in sequence

## Apply Fixes

Based on the requested fix type, execute the appropriate commands:

### If "eslint" or "all":

Run ESLint with auto-fix:

```bash
pnpm lint:fix
```

Or if that's not available:

```bash
npx eslint . --fix --ext .ts,.tsx,.vue,.js
```

### If "format" or "all":

Run Prettier to format all files:

```bash
pnpm format
```

Or if that's not available:

```bash
npx prettier --write "src/**/*.{ts,tsx,vue,js,json,md,less,css}"
```

### If "imports" or "all":

For Vue and TypeScript files in src/:

1. Find files with mixed import types
2. Organize imports in this order:
   - Node built-ins
   - External packages (vue, pinia, etc.)
   - Aliases (@/, @types/, etc.)
   - Relative imports (../, ./)
   - Type imports (import type)
3. Remove unused imports
4. Sort alphabetically within each group

### If "types" or "all":

For TypeScript and Vue files:

1. Find functions missing return type annotations
2. Find variables that could have explicit types
3. Add proper TypeScript interfaces where needed
4. Replace `any` with `unknown` or proper types
5. Add type annotations to:
   - Function parameters
   - Function return types
   - Component props
   - Composable returns

## Quick Fix Specific Patterns

### For Vue Files

- Ensure `lang="ts"` on script tags
- Add types to defineProps
- Add types to defineEmits
- Fix v-for without :key
- Fix missing alt on images

### For TypeScript Files

- Add return types to exported functions
- Type event handlers properly
- Fix optional chaining issues
- Add proper error types to catch blocks

### For Import Organization

```typescript
// Before:
import MyComponent from './MyComponent.vue';
import { ref } from 'vue';
import type { User } from '@types';
import { helper } from '../utils';

// After:
import { ref } from 'vue';

import type { User } from '@types';

import { helper } from '../utils';
import MyComponent from './MyComponent.vue';
```

## Report Results

After running fixes, report:

### ✅ Fixes Applied:

- List which fix types were run
- Number of files modified
- Any errors that couldn't be auto-fixed

### ⚠️ Manual Fixes Needed:

- List any ESLint errors that need manual fixing
- TypeScript errors that remain
- Complex import issues

### 📝 Next Steps:

- Run tests to ensure nothing broke
- Review changes before committing
- Fix any remaining manual issues

## Error Handling

If any command fails:

1. Report which command failed
2. Show the error message
3. Suggest alternative approach
4. Continue with other fixes if possible

## Examples

```bash
# Fix everything
/fix-quick

# Just ESLint
/fix-quick eslint

# Just formatting
/fix-quick format

# Just imports
/fix-quick imports

# Just add types
/fix-quick types
```

## Important Notes

- This command is meant for quick, safe fixes
- Always review changes before committing
- Some fixes may require manual intervention
- Run tests after applying fixes
- The 'types' option is more conservative to avoid breaking changes
