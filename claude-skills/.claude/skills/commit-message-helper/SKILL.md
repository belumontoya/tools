---
name: commit-message-helper
description: Helps write conventional commit messages following Design Studio standards. Ensures proper format, imperative mood, and clear descriptions.
---

# 📝 Commit Message Helper

Helps you write clear, consistent commit messages that follow Design Studio's conventional commit format.

## Why Good Commit Messages Matter

- ✅ Clear project history
- ✅ Easy to find specific changes
- ✅ Automated changelog generation
- ✅ Better PR titles (derived from commits)
- ✅ Team communication

## Conventional Commit Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Required: Type

**Choose one:**
- `proto` - New prototype or prototype changes
- `feat` - New feature (non-prototype)
- `fix` - Bug fix
- `docs` - Documentation only
- `refactor` - Code restructuring (no behavior change)
- `style` - Formatting, missing semicolons (no code change)
- `test` - Adding or updating tests
- `chore` - Build, tooling, dependencies
- `revert` - Revert previous commit

### Required: Description

**Rules:**
- Use **imperative mood** ("add" not "added" or "adds")
- Lowercase (no capital first letter)
- No period at end
- Max 72 characters for full commit message
- Be specific about WHAT changed

**Good examples:**
```
✅ add calendar popover with empty state
✅ fix power dialer filter application
✅ update meetings sidebar with chat functionality
✅ refactor user display name logic to composable
```

**Bad examples:**
```
❌ Added new feature (past tense)
❌ Adding calendar. (period at end)
❌ Updates (too vague)
❌ Fix bug (which bug?)
❌ WIP (not descriptive)
```

### Optional: Scope

**Use scope to specify WHERE the change is:**

**For prototypes:**
```
proto(power-dialer): add campaign templates tab
proto(breakout-rooms): fix participant assignment
proto(meetings-chat): update message styling
```

**For environments:**
```
feat(meetings-app): enhance sidebar functionality
fix(dpadmin): correct navigation highlight
```

**For shared components:**
```
feat(graph-component): add data source prop
fix(callbar): correct mute button state
```

**For infrastructure:**
```
chore(deps): update dialtone to v9.2.0
docs(readme): add installation instructions
```

### Optional: Body

**Use body for:**
- Explaining WHY (not what - the diff shows what)
- Additional context
- Breaking changes
- Related issues

```
proto(analytics): add call volume dashboard

Allows users to view call metrics over time with filterable date ranges.
Uses shared GraphComponent for consistency.

Closes #123
```

### Footer: Co-Authored-By

**Always include for AI-assisted commits:**

```
🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

## Complete Examples

### Example 1: New Prototype
```
proto(calendar-popover): add empty state component

Displays helpful message when no events are scheduled.
Uses Dialtone illustration and action button.

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Example 2: Environment Enhancement
```
feat(meetings-app): enhance sidebar with tabs

Adds tab interfaces to Chat, Participants, and AI sidebars.
Includes message history, participant management, and transcript display.

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Example 3: Bug Fix
```
fix(power-dialer): correct filter application in campaign view

Filters were not being applied to contact list. Now properly
filters based on selected criteria.

Closes #456

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Example 4: Documentation
```
docs(environments): update meetings-app sidebar documentation

Documents new tab-based interfaces for Chat, Participants, and AI
sidebars added in previous commit.

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Example 5: Refactor
```
refactor(shared): extract user display logic to composable

Moves getUserDisplayName from multiple files to shared composable.
No behavior changes, just reduces duplication.

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

## How I Help

When you ask me to write a commit message, I will:

1. **Analyze your changes:**
   - Check git diff
   - Understand what files changed
   - Determine appropriate type and scope

2. **Draft message:**
   - Choose correct type (proto, feat, fix, etc.)
   - Write clear, specific description
   - Add body if needed for context
   - Include co-authorship footer

3. **Validate:**
   - Ensure imperative mood
   - Check length (<72 chars)
   - Verify format
   - Confirm specificity

4. **Present for approval:**
   - Show you the message
   - Explain my choices
   - Adjust based on your feedback

## Common Scenarios

### Multiple Related Changes
**Option 1: One commit (if changes are related)**
```
proto(meetings): add 1:1 chat with enhanced sidebars

- Enhanced Chat sidebar with message tabs
- Enhanced Participants sidebar with status
- Enhanced AI sidebar with transcript
- Added DirectMessagesInDPM example
```

**Option 2: Separate commits (if changes are distinct)**
```
Commit 1: feat(meetings-app): enhance sidebar components
Commit 2: proto(direct-messages): add example using enhanced sidebars
Commit 3: docs(environments): update meetings-app documentation
```

### With Documentation Changes
**Always group docs with code:**
```
feat(meetings-app): enhance sidebar with tabs

Adds tab-based interfaces to all three sidebars.
Updates docs/environments/meetings-app.md with new features.

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Breaking Changes
**Mark clearly in footer:**
```
feat(graph-component): add required dataSource prop

BREAKING CHANGE: dataSource prop is now required.
Update all uses of GraphComponent to include dataSource prop.

Migration: <GraphComponent dataSource="api" ... />

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

## Tips

**Be specific:**
- ❌ "update prototype"
- ✅ "add empty state to calendar popover"

**Use imperative mood:**
- ❌ "added" (past tense)
- ❌ "adds" (present tense)
- ✅ "add" (imperative)

**Focus on what, not how:**
- ❌ "change line 45 in file.vue"
- ✅ "fix filter application in campaign view"

**Keep it concise:**
- First line: Quick summary
- Body: Additional details if needed
- Don't repeat what the diff shows

## Related

- **PR titles:** Use same format (type(scope): description)
- **Changelog:** Generated from commit messages
- **Git history:** Easy to search and understand
