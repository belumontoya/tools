---
description: Audit project dependencies for updates, vulnerabilities, and optimization opportunities
argument-hint: "[security|updates|unused|size|all] - defaults to 'all'"
---

## Parse Audit Type

Audit Type: $ARGUMENTS

Determine audit scope:

- `security` - Check for vulnerabilities
- `updates` - Check for available updates
- `unused` - Find unused dependencies
- `size` - Analyze bundle sizes
- `all` or empty - Complete audit

## Dependency Audit Process

### 1. Security Vulnerability Check

Run security audit:

```bash
pnpm audit
```

Analyze results:

- [ ] **Critical vulnerabilities** (must fix immediately)
- [ ] **High severity** (fix before deployment)
- [ ] **Moderate severity** (plan to fix)
- [ ] **Low severity** (consider fixing)

For each vulnerability:

```markdown
### Vulnerability: {Package Name}

- Severity: {Level}
- Current version: {version}
- Fixed in: {version}
- Issue: {Description}
- Impact: {How it affects the project}
- Fix: `pnpm update {package}` or manual resolution
```

### 2. Outdated Dependencies Analysis

Check for updates:

```bash
pnpm outdated
```

Categorize updates:

#### Major Version Updates

Dependencies with breaking changes:

```markdown
## Major Updates Available:

- vue: 3.4.0 → 3.5.0 (Check migration guide)
- vite: 4.x → 5.x (Build tool update)
- pinia: 2.1.x → 2.2.x (State management)

Risk Assessment:

- Breaking changes expected
- Migration effort required
- Testing needed
```

#### Minor Version Updates

Feature additions, backward compatible:

```markdown
## Minor Updates:

- @dialpad/dialtone: 3.119.0 → 3.120.0
- dexie: 3.2.4 → 3.2.5
- vue-router: 4.2.x → 4.3.x

Risk: Low - Backward compatible
```

#### Patch Version Updates

Bug fixes only:

```markdown
## Patch Updates:

- typescript: 5.3.2 → 5.3.3
- eslint: 8.55.0 → 8.55.1

Risk: Minimal - Bug fixes only
```

### 3. Unused Dependencies Detection

Identify potentially unused packages:

#### Direct Dependencies

Check package.json dependencies:

```typescript
// Scan for unused imports
const packagesInCode = new Set();
// Search all .ts, .vue, .js files for:
// - import statements
// - require() calls
// - dynamic imports

const declaredPackages = Object.keys(packageJson.dependencies);
const unusedPackages = declaredPackages.filter(pkg => !packagesInCode.has(pkg));
```

Common false positives to verify:

- [ ] Build tools (vite plugins)
- [ ] Type definitions (@types/\*)
- [ ] CSS/style imports
- [ ] Polyfills
- [ ] Runtime dependencies

#### Dev Dependencies

Check if dev deps are actually used:

```markdown
## Potentially Unused:

- {package}: No imports found
  - Check: Build configuration
  - Check: Script usage
  - Check: Plugin registration
```

### 4. Bundle Size Analysis

Analyze package sizes:

```bash
# Check package sizes
pnpm list --depth=0 --json | jq '.[] | {name, size}'
```

#### Large Dependencies

Identify size optimization opportunities:

```markdown
## Bundle Impact Analysis:

### Heavy Dependencies:

1. **moment.js** (250KB)
   - Alternative: date-fns (30KB for used functions)
   - Or use native Intl.DateTimeFormat

2. **lodash** (70KB)
   - Current usage: Only using 5 functions
   - Alternative: Import specific functions
   - Or use native alternatives

3. **@dialpad/dialtone** (500KB)
   - Currently importing entire library
   - Opportunity: Tree-shake unused components
```

#### Duplicate Dependencies

Find duplicate packages:

```markdown
## Duplicates Found:

- tslib: 3 versions (2.4.0, 2.5.0, 2.6.0)
  - Resolution: Force single version in package.json
- vue: 2 instances (different minors)
  - Fix: Align all to same version
```

### 5. License Compliance

Check license compatibility:

```bash
pnpm licenses list
```

Categorize licenses:

- [ ] **Permissive** (MIT, Apache, BSD) - OK
- [ ] **Copyleft** (GPL, AGPL) - Review required
- [ ] **Commercial** - License needed
- [ ] **Unknown** - Investigation required

```markdown
## License Review:

- MIT: 45 packages ✅
- Apache-2.0: 12 packages ✅
- ISC: 8 packages ✅
- GPL-3.0: 1 package ⚠️ (review usage)
- Unknown: 2 packages ❌ (investigate)
```

### 6. Dependency Graph Analysis

Check for circular dependencies:

```markdown
## Dependency Tree Issues:

- Circular dependency: A → B → C → A
- Deep nesting: Package X is 8 levels deep
- Multiple versions: React has 3 versions in tree
```

### 7. Performance Impact

Analyze load time impact:

```markdown
## Load Time Analysis:

- Initial bundle: 250KB (gzipped)
- Lazy chunks: 15 chunks, avg 50KB
- Critical CSS: 45KB
- Time to Interactive: 2.3s

### Heavy Imports:

1. Chart library: 150KB - Consider lazy loading
2. Icon library: 80KB - Import only used icons
3. Animation lib: 60KB - Load on demand
```

## Optimization Recommendations

### Immediate Actions (Security)

```bash
# Fix critical vulnerabilities
pnpm audit fix

# Update specific vulnerable package
pnpm update {package}@{safe-version}

# If nested dependency, use resolutions
# In package.json:
"resolutions": {
  "vulnerable-package": "^2.0.0"
}
```

### Quick Wins (Performance)

1. **Tree-shaking improvements**:

```typescript
// Before: Entire library
import * as _ from 'lodash';

// After: Specific imports
import debounce from 'lodash/debounce';
```

2. **Dynamic imports**:

```typescript
// Before: Always loaded
import HeavyComponent from './HeavyComponent.vue';

// After: Lazy loaded
const HeavyComponent = () => import('./HeavyComponent.vue');
```

3. **Remove unused packages**:

```bash
pnpm remove {unused-package}
```

### Medium-term Improvements

1. **Replace heavy dependencies**:

```markdown
Replace moment.js with date-fns:

- Reduction: 220KB saved
- Migration effort: Medium
- Timeline: 1-2 sprints
```

2. **Consolidate duplicate packages**:

```json
// Add to package.json
"resolutions": {
  "tslib": "^2.6.0",
  "vue": "^3.4.0"
}
```

### Long-term Strategy

1. **Establish dependency budget**:
   - Max bundle size: 500KB
   - Max initial load: 200KB
   - Max dependencies: 50 direct

2. **Regular audit schedule**:
   - Weekly: Security check
   - Monthly: Update check
   - Quarterly: Full audit

## Audit Report

### 📊 Summary Statistics

```markdown
## Dependency Audit Results:

### Counts:

- Total dependencies: {count}
- Direct dependencies: {count}
- Dev dependencies: {count}
- Optional dependencies: {count}

### Security:

- Critical vulnerabilities: {count} 🔴
- High severity: {count} 🟠
- Moderate severity: {count} 🟡
- Low severity: {count} ⚪

### Updates Available:

- Major updates: {count}
- Minor updates: {count}
- Patch updates: {count}

### Bundle Size:

- Total size: {size}MB
- Largest package: {name} ({size}KB)
- Potential savings: {size}KB
```

### 🚨 Critical Issues

1. **Security vulnerabilities requiring immediate action**
2. **License compliance issues**
3. **Breaking changes in critical deps**

### ⚠️ Warnings

1. **Large bundle size impacts**
2. **Deprecated packages in use**
3. **Unmaintained dependencies**

### ✅ Recommendations

#### Priority 1 - Immediate

```bash
# Security fixes
pnpm audit fix --audit-level=high

# Critical updates
pnpm update {critical-packages}
```

#### Priority 2 - This Sprint

- Remove unused dependencies
- Update minor versions
- Fix duplicate packages

#### Priority 3 - Next Quarter

- Replace heavy dependencies
- Migrate deprecated packages
- Optimize bundle splitting

### 📝 Migration Guides

For major updates identified:

```markdown
## Vue 3.4 → 3.5 Migration:

1. Review breaking changes: {link}
2. Update code patterns
3. Test thoroughly
4. Update TypeScript types

## Vite 4 → 5 Migration:

1. Update config format
2. Check plugin compatibility
3. Update build scripts
```

## CI/CD Integration

Suggest automated checks:

```yaml
# .github/workflows/dependency-audit.yml
name: Dependency Audit
on:
  schedule:
    - cron: '0 0 * * 1' # Weekly
  pull_request:
    paths:
      - 'package.json'
      - 'pnpm-lock.yaml'

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Security Audit
        run: pnpm audit --audit-level=high
      - name: License Check
        run: pnpm licenses list
      - name: Bundle Size Check
        run: pnpm build && pnpm size-limit
```

## Important Notes

- Always test after updates
- Review changelogs for breaking changes
- Keep resolutions minimal
- Document why packages are needed
- Consider long-term maintenance burden
- Monitor bundle size trends
- Automate what can be automated
