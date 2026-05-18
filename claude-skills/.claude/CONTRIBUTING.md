# Contributing to Claude Code Resource Library

Thank you for considering contributing improvements back to the library! This guide helps you determine if your customization should be contributed upstream.

---

## Quick Decision Tree

```text
Does your improvement fit ANY of these categories?
├─ YES → Read "Contribution Eligibility" section below
└─ NO → Keep it in your project (that's totally fine!)

Categories:
✅ New generic agent (e.g., "test-generator", "api-client-builder")
✅ New universal skill (e.g., "accessibility-checker", "performance-analyzer")
✅ New framework-agnostic command (e.g., "/deps-upgrade", "/security-scan")
✅ Bug fix in existing resource
✅ Documentation improvement
✅ Hook system enhancement
✅ Setup script improvement
```

---

## Contribution Eligibility Matrix

Use this matrix to evaluate if your contribution should be shared:

| Question | If YES... | If NO... |
|----------|-----------|----------|
| **1. Does it work without modification for ≥3 different projects?** | ✅ High candidate | ⚠️ Needs abstraction |
| **2. Does it reference project-specific names/paths/APIs?** | ⚠️ Needs abstraction | ✅ Good candidate |
| **3. Is it framework/library agnostic (or supports multiple)?** | ✅ Excellent candidate | ⚠️ Consider templates |
| **4. Does it solve a common problem most teams face?** | ✅ High value | ❌ Keep it private |
| **5. Can it be documented clearly for others to understand?** | ✅ Ready to contribute | ⚠️ Refine first |
| **6. Does it depend on internal/proprietary tools?** | ❌ Keep it private | ✅ Can be shared |

### Scoring Guide

- **5-6 ✅**: Definitely contribute!
- **3-4 ⚠️**: Abstract/generalize first, then contribute
- **0-2 ❌**: Keep it project-specific

---

## Examples: Should I Contribute?

### ✅ YES - Contribute These

**Example 1: Performance Monitoring Agent**

```markdown
# Before (project-specific)
- Checks Beacon's IndexedDB query performance
- References specific table names
- Uses Beacon's debug logger

# After (abstracted)
- Checks database query performance (IndexedDB/localStorage/any)
- Uses configurable table patterns
- Uses generic logging patterns
```

**Why contribute?** Solves common problem, can be generalized, works across projects.

---

**Example 2: Accessibility Checker Skill**

```typescript
// Already generic - immediate contribution
{
  "accessibility-checker": {
    "type": "domain",
    "enforcement": "suggest",
    "promptTriggers": {
      "keywords": ["accessibility", "a11y", "aria", "screen reader"]
    },
    "fileTriggers": {
      "pathPatterns": ["**/*.{vue,tsx,jsx,html}"]
    }
  }
}
```

**Why contribute?** Framework-agnostic, universal problem, no customization needed.

---

**Example 3: Git Commit Message Formatter Hook**

```bash
#!/bin/bash
# Enforces conventional commits format
# Works for any project with Git

if ! grep -qE "^(feat|fix|docs|style|refactor|test|chore):" "$1"; then
  echo "❌ Commit message must follow conventional commits format"
  exit 1
fi
```

**Why contribute?** Universal, no dependencies, solves common pain point.

---

### ⚠️ ABSTRACT FIRST - Then Contribute

**Example 4: API Client Generator**

```markdown
# Current (too specific)
- Generates clients for Dialpad's internal API
- Uses Dialpad auth patterns
- References @dialpad/api-client

# Abstracted version
- Generates clients from OpenAPI specs
- Supports multiple auth strategies (JWT, OAuth, API key)
- Configurable via template system
```

**Action needed:** Create configurable template system, document customization.

---

**Example 5: Component Naming Enforcer**

```json
// Current (too specific)
{
  "keywords": ["beacon-", "dp3-", "DialpadButton"]
}

// Abstracted version
{
  "keywords": ["{{PREFIX}}-", "{{COMPONENT_PATTERN}}"],
  "configuration": {
    "prefix": "your-prefix",
    "pattern": "^[A-Z][a-zA-Z]+$"
  }
}
```

**Action needed:** Add variable substitution system, provide examples.

---

### ❌ NO - Keep These Private

**Example 6: Dialpad SSO Integration Agent**

- Specific to Dialpad's internal SSO
- References internal API endpoints
- Requires VPN access

**Why not?** Too organization-specific, can't be used by others.

---

**Example 7: Beacon Data Migration Scripts**

- Migrates Beacon's IndexedDB schema v12 → v13
- References Beacon-specific tables
- Uses Beacon's migration system

**Why not?** Project-specific data structure, not reusable.

---

**Example 8: Internal Tooling Shortcuts**

```typescript
// Shortcuts to internal Dialpad tools
shortcuts.register('j', 'Open Jira ticket for current feature');
shortcuts.register('s', 'Open Slack channel for team');
```

**Why not?** Internal tools, no external value.

---

## Creating New Resources

### Creating a New Agent (Recommended Method)

**⚠️ Use the `meta-agent` agent to create high-quality agents**

The meta-agent specializes in creating new Claude Code agent configurations with proper structure, tool selection, and documentation.

**How to use:**

```bash
# Start Claude Code session
claude

# Ask meta-agent to create your agent
> "Use the meta-agent to create a new agent that helps with [description of what your agent should do]. Make it generic enough for multiple projects."

# Examples:
> "Use meta-agent to create an agent that generates comprehensive API documentation from OpenAPI specs"
> "Use meta-agent to create an agent that analyzes bundle size and suggests optimizations"
> "Use meta-agent to create an agent that helps migrate between framework versions"
```

**Why use meta-agent?**
- Ensures proper agent structure and frontmatter
- Selects appropriate tools and capabilities
- Creates comprehensive documentation
- Follows best practices for agent design
- Generates activation triggers and examples

**Manual creation (not recommended):**
If you prefer manual creation, follow the template in `.claude/agents/` and ensure you include:
- Clear purpose statement
- Tool selection rationale
- Activation examples
- Configuration requirements

---

### Creating a New Skill (Recommended Method)

**⚠️ Use the `skill-developer` skill to create high-quality skills**

The skill-developer skill helps you design, structure, and implement new skills with proper activation rules and documentation.

**How to use:**

```bash
# Start Claude Code session
claude

# Activate skill-developer and describe your need
> "I want to create a skill that enforces [pattern/convention]. It should activate when [triggers]."

# Examples:
> "Create a skill that enforces consistent error handling patterns across the codebase"
> "Create a skill that ensures proper TypeScript type safety for API responses"
> "Create a skill that enforces accessibility standards in component development"
```

**Why use skill-developer?**
- Helps identify proper skill type (domain, capability, constraint)
- Designs effective activation triggers (keywords, file patterns, content patterns)
- Creates comprehensive skill documentation structure
- Ensures proper integration with skill-rules.json
- Validates skill scope and generalizability

**Manual creation (not recommended):**
If you prefer manual creation, follow the template in `.claude/skills/` and ensure you:
1. Create skill directory: `.claude/skills/your-skill/`
2. Add `SKILL.md` with proper frontmatter
3. Add entry to `skill-rules.json`
4. Include example patterns and anti-patterns
5. Document configuration requirements

---

## Abstraction Checklist

Before contributing, ensure your resource passes these checks:

### For Agents

- [ ] No hardcoded project names (use `{{PROJECT_NAME}}` placeholder)
- [ ] No specific API endpoints (use configuration examples)
- [ ] Works with ≥2 different project structures
- [ ] Documentation includes "How to Customize" section
- [ ] Example usage provided
- [ ] **Recommended:** Created or validated using `meta-agent`

### For Skills

- [ ] Path patterns use wildcards (e.g., `src/**/*.vue` not `beacon/src/**/*.vue`)
- [ ] Keywords are generic (e.g., "debug" not "beacon-debug")
- [ ] No references to proprietary libraries
- [ ] Works across multiple frameworks (or documented as framework-specific)
- [ ] Includes configuration guide
- [ ] **Recommended:** Created or validated using `skill-developer` skill

### For Commands

- [ ] No hardcoded paths
- [ ] Uses environment variables where appropriate
- [ ] Works in any project structure
- [ ] Help text is clear and complete
- [ ] Includes usage examples

### For Hooks

- [ ] No project-specific logic
- [ ] Configurable via environment variables
- [ ] Error handling for missing dependencies
- [ ] Works on macOS, Linux, Windows (or documents limitations)
- [ ] Includes test script

---

## How to Contribute

### 1. Fork & Branch

```bash
git clone https://github.com/your-org/design-tools.git
cd design-tools
git checkout -b contrib/your-feature-name
```

### 2. Create Your Resource

#### For New Agents (Using meta-agent):

```bash
# Start Claude Code
claude

# In Claude session:
> "Use meta-agent to create a new agent for [your use case]. The agent should [capabilities]. Make it generic for multiple projects."

# meta-agent will create:
# - .claude/agents/your-agent.md with proper structure
# - Documentation and examples
# - Tool selection and configuration

# Review and refine the generated agent
```

#### For New Skills (Using skill-developer):

```bash
# Start Claude Code
claude

# In Claude session:
> "I want to create a skill that [description]. It should activate when [conditions]."

# skill-developer will help create:
# - .claude/skills/your-skill/SKILL.md
# - Entry in skill-rules.json
# - Proper activation triggers
# - Documentation structure

# Review and refine the generated skill
```

#### Manual Creation (If Not Using Agents/Skills):

```bash
# For a new agent
vim .claude/agents/your-agent.md

# For a new skill
mkdir -p .claude/skills/your-skill
vim .claude/skills/your-skill/SKILL.md
vim .claude/skills/skill-rules.json  # Add entry

# For a new command
vim .claude/commands/your-command.md
```

### 3. Document Configuration Needs

Create `CONFIGURATION.md` in your resource directory:

```markdown
# Configuration Guide: Your Feature

## Required Customizations

1. **Update paths** (5 min)
   - Open `your-resource.md`
   - Replace `{{PROJECT_ROOT}}` with your source directory
   - Example: `src/` → `app/`

2. **Set environment variables** (2 min)
   ```bash
   export YOUR_API_KEY="your-key"
   export YOUR_ENDPOINT="https://api.example.com"
   ```

## Optional Customizations

[...]
```

### 4. Add Examples

Include `EXAMPLES.md` showing real-world usage:

```markdown
# Examples: Your Feature

## Example 1: Vue 3 Project

[Concrete example with file paths, commands, expected output]

## Example 2: React Project

[Different framework example]

## Example 3: Edge Case

[How it handles unusual scenarios]
```

### 5. Test Across Projects

Test your contribution in ≥2 different projects:

- [ ] Tested in Vue 3 project
- [ ] Tested in React project
- [ ] Tested in different directory structure
- [ ] Works without modification (or minimal, documented customization)

### 6. Update Main Documentation

- [ ] Added entry to `.claude/README.md` (Quick Reference Table)
- [ ] Added entry to `.claude/HOWTO.md` (Installation Checklist)
- [ ] Updated version in `.claude/.version`

### 7. Submit Pull Request

```bash
git add .
git commit -m "feat: add generic-feature-name agent"
git push origin contrib/your-feature-name
```

**PR Template:**

```markdown
## What does this add?

[Brief description]

## Creation method

- [ ] Created using meta-agent (for agents)
- [ ] Created using skill-developer (for skills)
- [ ] Created manually with validation

## Why is this useful?

[Problem it solves]

## Tested in:

- [ ] Project A (Vue 3 + TypeScript)
- [ ] Project B (React + TypeScript)
- [ ] Different directory structures

## Configuration required?

[List any customization steps users must take]

## Breaking changes?

[None / List any]

## Documentation updated?

- [ ] HOWTO.md
- [ ] README.md
- [ ] CONFIGURATION.md included
- [ ] EXAMPLES.md included
```

---

## Maintaining Version Numbers

### When to Increment Version

Follow [Semantic Versioning](https://semver.org/):

**MAJOR version (x.0.0)** - Increment when:
- Breaking changes that require user action
- Resources are removed or renamed
- Skill activation rules change significantly
- Installation process changes incompatibly

**MINOR version (1.x.0)** - Increment when:
- New agents, skills, or commands added
- New features in existing resources
- Backward-compatible improvements
- Documentation enhancements

**PATCH version (1.0.x)** - Increment when:
- Bug fixes in existing resources
- Typo corrections in documentation
- Minor improvements that don't add features
- Clarifications in examples

### How to Update Version

1. **Update version file:**
   ```bash
   echo "1.1.0" > .claude/.version
   ```

2. **Update script constant:**
   Edit `scripts/install-claude-resources.sh`:
   ```bash
   VERSION="1.1.0"
   ```

3. **Update CHANGELOG.md:**
   - Move items from `[Unreleased]` to new version section
   - Add date in ISO format (YYYY-MM-DD)
   - Use proper categories: Added, Changed, Deprecated, Removed, Fixed, Security

   ```markdown
   ## [1.1.0] - 2025-11-15

   ### Added
   - New feature description

   ### Changed
   - Updated feature description
   ```

4. **Commit changes:**
   ```bash
   git add .claude/.version scripts/install-claude-resources.sh .claude/CHANGELOG.md
   git commit -m "chore: bump version to 1.1.0"
   ```

### Version Update Checklist

Before releasing a new version:

- [ ] Version number updated in `.claude/.version`
- [ ] Version number updated in `scripts/install-claude-resources.sh`
- [ ] CHANGELOG.md updated with all changes
- [ ] Date added to CHANGELOG.md entry
- [ ] All changes tested in at least one project
- [ ] Documentation reflects any new features
- [ ] Breaking changes clearly documented

---

## Review Process

1. **Maintainer reviews** for:
   - Generalizability
   - Documentation completeness
   - Test coverage
   - Naming conventions
   - Proper use of meta-agent/skill-developer (if applicable)

2. **Community testing** (optional for major features):
   - Posted in team Slack for volunteers
   - Tested in ≥3 projects

3. **Merge & version bump**:
   - Merged to `main`
   - Version incremented (semver)
   - Announced in release notes

---

## Recognition

Contributors are credited in:

- `CONTRIBUTORS.md`
- Release notes
- Resource documentation (`Author: @username`)

---

## Questions?

- **Not sure if yours qualifies?** Open a discussion issue with "Contribution Question" label
- **Need help abstracting?** Tag maintainers for feedback
- **Want help using meta-agent or skill-developer?** See their documentation in `.claude/agents/meta-agent.md` and `.claude/skills/skill-developer/SKILL.md`
- **Want to pair on generalization?** Schedule office hours

---

## Best Practices

### Use Built-in Tools

**For agents:**
- Always consider using `meta-agent` first
- It ensures consistency and completeness
- Produces better-structured agents than manual creation

**For skills:**
- Always consider using `skill-developer` first
- It helps design proper activation triggers
- Ensures skills integrate correctly with the system

### Keep It Generic

- Replace project-specific names with `{{PLACEHOLDERS}}`
- Use configuration files instead of hardcoded values
- Document all customization points
- Test in multiple project contexts

### Document Thoroughly

- Clear README in resource directory
- CONFIGURATION.md for setup steps
- EXAMPLES.md with real-world scenarios
- Inline comments explaining "why" not just "what"

---

## Version History

**v1.0.0** - Initial contribution guidelines
**v1.1.0** - Added meta-agent and skill-developer guidance
