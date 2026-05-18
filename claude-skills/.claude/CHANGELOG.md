# Changelog

All notable changes to Claude Code Resources will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `analyze-tests` skill: reads source to identify failure modes, evaluates test coverage against those failures, flags gaps with consequences and specific tests to add

### Changed
- (Future changes will be listed here before release)

### Deprecated
- (Future changes will be listed here before release)

### Removed
- (Future changes will be listed here before release)

### Fixed
- (Future changes will be listed here before release)

### Security
- (Future changes will be listed here before release)

---

## [1.0.0] - 2025-11-04

### Added

**Installation System:**
- Installation script (`scripts/install-claude-resources.sh`) with version tracking
- Automated backup creation before upgrades
- Package manager detection (pnpm/npm)
- Automatic hook dependency installation
- Post-install guidance and next steps

**Version Management:**
- `.version` file for tracking installed version
- CHANGELOG.md for documenting changes
- Version comparison workflow

**Agents (9 specialized AI workers):**
- `code-analyzer.md` - Deep code analysis and pattern detection
- `meta-agent.md` - High-level project orchestration and agent creation
- `data-agent.md` - Data layer operations and IndexedDB management
- `frontend-error-fixer.md` - Browser and build error resolution
- `auto-error-resolver.md` - Automatic TypeScript/compilation error fixes
- `plan-reviewer.md` - Review development plans before implementation
- `refactor-planner.md` - Create comprehensive refactoring plans
- `code-refactor-master.md` - Execute complex refactoring operations
- `web-research-specialist.md` - Research solutions and best practices
- `documentation-architect.md` - Create and maintain documentation

**Commands (10 slash commands):**
- `/bug-hunt` - Systematically hunt for bugs in components/features
- `/deps-audit` - Audit dependencies for security and updates
- `/dev-docs` - Create comprehensive development documentation
- `/dev-docs-update` - Update docs before context reset
- `/feature-start` - Begin new feature with analysis and planning
- `/fix-quick` - Apply common quick fixes (linting, formatting, etc.)
- `/perf-check` - Analyze performance issues
- `/pr-prep` - Prepare changes for pull request
- `/test-create` - Generate comprehensive tests
- `/migrate-component` - Migrate components to latest patterns

**Skills (5 domain knowledge modules):**
- `debug-logger-enforcer/` - Consistent debug logging patterns
- `frontend-dev-guidelines/` - Vue 3 + TypeScript + Dialtone best practices
- `project-planning/` - Strategic planning methodology (framework-agnostic)
- `skill-developer/` - Meta-skill for creating new skills
- `step-by-step-execution/` - Methodical implementation patterns (framework-agnostic)

**Hook System:**
- `skill-activation-prompt.sh` - Suggests relevant skills based on user prompts
- `skill-activation-prompt.ts` - TypeScript implementation
- `post-tool-use-tracker.sh` - Tracks file modifications for context
- Automatic skill activation based on keywords, file patterns, and content patterns

**Documentation:**
- `README.md` - Project-specific setup guide
- `HOWTO.md` - Comprehensive installation and customization guide
- `CONTRIBUTING.md` - Contribution guidelines with decision tree matrix
- `settings.json` - Hook configuration
- `skill-rules.json` - Skill activation rules and triggers

**Configuration:**
- Hook system with UserPromptSubmit and PostToolUse triggers
- Skill activation rules for contextual intelligence
- TypeScript dependencies for hook system

### Notes

This is the initial public release of the Claude Code Resource Library. All resources have been tested in the Beacon project (Vue 3 + TypeScript + IndexedDB) and are ready for adaptation to other projects.

For installation instructions, see `HOWTO.md`.
For contribution guidelines, see `CONTRIBUTING.md`.
