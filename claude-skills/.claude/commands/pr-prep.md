---
description: Prepare changes for pull request with comprehensive checks and PR description
argument-hint: "Brief description of changes - e.g., 'Added user notification feature'"
---

## Feature Description

Changes: $ARGUMENTS

## Pre-Pull Request Checklist

Perform comprehensive checks before creating a pull request:

### 1. Code Quality Checks

#### Linting

Run ESLint to check for issues:

```bash
pnpm lint
```

Report any errors or warnings found.

#### Type Checking

Run TypeScript compiler:

```bash
pnpm type-check
```

Or:

```bash
npx vue-tsc --noEmit
```

Ensure no TypeScript errors.

#### Formatting

Check if all files are properly formatted:

```bash
pnpm format:check
```

If not, run formatter.

### 2. Code Review Checklist

#### Clean Code

Search for and flag:

- [ ] `console.log` statements (except intentional debug logging)
- [ ] `console.error/warn` (unless proper error handling)
- [ ] Commented out code blocks
- [ ] `TODO` or `FIXME` comments that should be resolved
- [ ] Debugging artifacts (debugger statements, test data)
- [ ] Hard-coded values that should be constants
- [ ] Duplicate code that could be refactored

#### TypeScript Quality

Check for:

- [ ] Any usage of `any` type
- [ ] Missing type annotations
- [ ] Proper error types in catch blocks
- [ ] Type assertions that could be type guards

#### Vue Specific

Verify:

- [ ] All components use `<script setup lang="ts">`
- [ ] Props have TypeScript interfaces
- [ ] Emits are properly typed
- [ ] v-for has :key
- [ ] Computed vs methods usage is appropriate
- [ ] No inline styles (use classes)

### 3. Testing Coverage

#### Identify Missing Tests

Look for:

- New components without test files
- New composables without tests
- New utility functions without tests
- Modified components with outdated tests

List files that need tests:

```markdown
## Files Needing Tests:

- [ ] src/components/...
- [ ] src/composables/...
- [ ] src/utils/...
```

#### Run Existing Tests

```bash
pnpm test
```

Ensure all tests pass.

### 4. Accessibility Audit

Check for:

- [ ] Proper ARIA labels on interactive elements
- [ ] Keyboard navigation support
- [ ] Focus management
- [ ] Alt text on images
- [ ] Proper heading hierarchy
- [ ] Color contrast (if new colors added)
- [ ] Screen reader compatibility

### 5. Responsive Design Check

Verify:

- [ ] Mobile viewport (320px - 768px)
- [ ] Tablet viewport (768px - 1024px)
- [ ] Desktop viewport (1024px+)
- [ ] No horizontal scrolling
- [ ] Touch-friendly interaction areas
- [ ] Proper text sizing

### 6. Performance Considerations

Check for:

- [ ] Large bundle additions (check if lazy loading needed)
- [ ] Unnecessary re-renders
- [ ] Missing memoization
- [ ] Large data without virtualization
- [ ] Unoptimized images
- [ ] Memory leaks (event listeners, intervals)

### 7. Documentation Updates

Ensure:

- [ ] README updated if new feature
- [ ] Component README if complex component added
- [ ] JSDoc comments on public APIs
- [ ] Architecture docs updated if structure changed
- [ ] Migration guide if breaking changes

### 8. Git History Review

Check commit history:

```bash
git log --oneline -10
```

Ensure:

- [ ] Commits have clear messages
- [ ] No merge commits from main (use rebase)
- [ ] No accidental commits (node_modules, .env, etc.)

### 9. Dependency Audit

If dependencies were added:

```bash
pnpm audit
```

Check for:

- [ ] Security vulnerabilities
- [ ] License compatibility
- [ ] Bundle size impact
- [ ] Necessity of the dependency

### 10. Generate PR Description

Based on the analysis, generate a comprehensive PR description:

```markdown
## 🎯 Purpose

{Brief description of what this PR does and why}

## 🔄 Changes Made

### Features

- ✨ {New feature additions}

### Improvements

- 🔧 {Enhancements to existing features}

### Bug Fixes

- 🐛 {Any bugs fixed}

### Refactoring

- ♻️ {Code improvements without functionality change}

## 📸 Screenshots/Demo

{If UI changes, include screenshots or recording}

## 🧪 Testing

- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] Cross-browser testing done
- [ ] Mobile testing completed

## 📋 Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No console.logs or debugging code
- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] Accessible (ARIA labels, keyboard nav)
- [ ] Responsive design verified

## 🔗 Related Issues

Closes #XXX

## 💡 Additional Notes

{Any context reviewers should know}

## 🚀 Deployment Notes

{Any special deployment considerations}
```

## Summary Report

### ✅ Ready for PR:

- List what's complete and passing

### ⚠️ Needs Attention:

- List any issues found that need fixing

### 📝 Action Items:

1. Fix any critical issues
2. Add missing tests
3. Update documentation
4. Create PR with generated description

### 🎯 PR Title Suggestion:

Based on the changes, suggest a PR title following conventional commits:

- `feat:` for new features
- `fix:` for bug fixes
- `refactor:` for code improvements
- `docs:` for documentation
- `test:` for tests
- `chore:` for maintenance

Example: `feat: add user notification system with real-time updates`

## Important Notes

- Fix all critical issues before creating PR
- The more thorough the prep, the smoother the review
- Consider breaking large PRs into smaller ones
- Always test on a fresh checkout
- Review your own PR first before requesting reviews
