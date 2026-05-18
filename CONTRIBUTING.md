# Contributing to Design Tools

Monorepo containing independent developer tools for Dialpad design and engineering teams.

## Table of Contents

- [Overview](#overview)
- [Adding a New Tool](#adding-a-new-tool)
- [Tool Structure Requirements](#tool-structure-requirements)
- [Documentation Standards](#documentation-standards)
- [Code Quality Standards](#code-quality-standards)
- [Modifying Existing Tools](#modifying-existing-tools)
- [Pull Request Process](#pull-request-process)
- [Tool-Specific Guidelines](#tool-specific-guidelines)

## Overview

Tools: Houston CLI, CSS Converter, GCP Cloud Functions, Claude Skills, Auto Update Plugin

Each tool is independent: separate cloning (sparse-checkout), deployment, maintenance, versioning.

## Adding a New Tool

### 1. Proposal Phase

Create GitHub issue with:
- Tool name, purpose, target users
- Deployment method
- Maintenance plan
- Justification for inclusion

Get approval from the repo owner. Verify no duplication.

### 2. Create Tool Directory

Root-level directory structure:

```bash
design-tools/
├── your-new-tool/
│   ├── README.md           # Required
│   ├── CHANGELOG.md        # Required
│   ├── package.json        # If Node.js-based
│   ├── src/
│   ├── docs/
│   └── scripts/
```

Do not nest tools inside other tools.

### 3. Initialize

```bash
cd design-tools && mkdir your-new-tool && cd your-new-tool
npm init -y  # If Node.js-based
touch README.md CHANGELOG.md
```

## Tool Structure Requirements

### Required Files

**README.md** must include:
- Tool name and description
- Features
- Installation/Setup
- Usage examples
- Documentation links
- Deployment instructions
- Troubleshooting
- Maintenance (owner, last updated)

**CHANGELOG.md** follows [Keep a Changelog](https://keepachangelog.com/):
```markdown
## [Unreleased]
### Added
## [1.0.0] - 2025-01-15
### Added
```

**package.json** (Node.js tools):
```json
{
  "name": "@dialpad/your-tool",
  "version": "1.0.0",
  "description": "Brief description",
  "repository": {
    "type": "git",
    "url": "https://github.com/dialpad/design-tools.git",
    "directory": "your-tool"
  }
}
```

## Documentation Standards

Requirements:
- Comprehensive README
- CHANGELOG tracking versions
- Additional docs in `docs/` subfolder
- Breadcrumb navigation in all docs

Breadcrumb format:
```markdown
# Page Title
**Navigation**: [Home](../../README.md) > [Tool Name](../README.md) > Current Page
```

## Code Quality Standards

General:
- Follow existing code style
- Use TypeScript
- JSDoc comments for public APIs
- Error handling required
- No hardcoded credentials
- Validate inputs
- Meaningful variable names

Security:
- Never commit: API keys, passwords, tokens, real credentials
- Use `.env.example` for templates
- Store secrets in environment variables
- Document required environment variables

File structure:
```
your-tool/
├── README.md
├── CHANGELOG.md
├── package.json
├── .env.example
├── .gitignore
├── src/
├── docs/
└── scripts/
```

## Modifying Existing Tools

### Branch Strategy

```bash
git checkout -b tool-name/feature-description
```

Examples: `houston-cli/add-testing-mode`, `gcp-functions/update-cors`

### Process

1. Update code following existing patterns
2. Update documentation if behavior changes
3. Update CHANGELOG.md
4. Test thoroughly

### Testing

- Test tool in isolation
- Verify documentation instructions
- Check for breaking changes
- Test deployment process

## Pull Request Process

### Title Format

```
type: TOOL-NAME brief description
```

Types: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`

Examples:
- `feat: GCP-FUNCTIONS add gpt-5.1 model support`
- `fix: HOUSTON-CLI correct template path resolution`

### PR Template

```markdown
## What Changed
## Why
## Tool Affected
## Testing
## Documentation Updated
## Deployment Notes
```

### PR Checklist

- Code follows style guidelines
- Documentation updated
- CHANGELOG.md updated
- No credentials in code
- Tests pass
- Tool works in isolation

## Tool-Specific Guidelines

### Houston CLI
- Follow CLI command patterns
- Use `prompts` library
- Add commands to `bin/houston.js`
- Test with `testing-mode on`

### CSS Converter
- Maintain token mappings in `staticMappings.js`
- Test all conversion paths
- Update color algorithms carefully

### GCP Cloud Functions
- Use GCP Secret Manager for API keys
- Document CORS origins
- User-friendly error messages
- Log all requests (sanitized)
- Include complete gcloud commands

### Claude Skills
- General-purpose, no repo-specific logic
- Clear trigger conditions
- Include usage examples

## Deployment

- Houston CLI: `npm publish`
- CSS Converter: `git subtree push --prefix css-converter origin gh-pages`
- GCP Functions: `gcloud functions deploy`
- Claude Skills: Copy/paste into target repo

## Maintenance

Tool ownership format:
```markdown
- Owner: Belu Montoya / [Person]
- Last Updated: YYYY-MM-DD
- Status: Active / Maintenance / Deprecated
```

Deprecation: Update README with banner, migration path, timeline.
