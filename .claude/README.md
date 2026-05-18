# Claude Code Integration for Design Tools

## Project Overview

**Design Tools** is a monorepo containing 4 independent developer tools for Dialpad's design and engineering teams:

1. **Houston CLI** - Scaffold Vue component prototypes
2. **CSS Converter** - Convert between CSS, Tailwind, and Dialtone
3. **GCP Functions** - Backend AI services and utilities
4. **Claude Skills** - Reusable AI development workflows

---

## Repository Structure

```
design-tools/
├── houston-cli/         # Vue scaffolding CLI (npm package)
├── css-converter/       # CSS conversion web app (GitHub Pages)
├── gcp-functions/       # Cloud Functions (AI/utilities)
├── claude-skills/       # Claude Code skills collection
│   └── .claude/skills/  # 14 portable, framework-agnostic skills
├── src/                 # Landing page (Vue 3 + Vite)
│   ├── views/           # Tool detail pages
│   ├── components/      # Shared components
│   └── style.css        # Gradient + glass design system
├── scripts/             # Build automation
│   ├── generate-catalog.js   # Auto-generates tools.json
│   ├── package-skills.js     # Packages skills to ZIPs
│   └── convert-docs.js       # Converts MD to JSON
└── public/
    ├── tools.json       # Tool catalog (auto-generated)
    └── downloads/skills/  # Individual skill ZIPs
```

---

## Key Patterns

### Technology Stack

- **Framework**: Vue 3 with Composition API (`<script setup>`)
- **Build Tool**: Vite 6.3.5
- **UI Library**: Dialtone Design System (@dialpad/dialtone)
- **Router**: Vue Router 4 (hash mode for GitHub Pages)
- **Deployment**: GitHub Pages at `dialpad.github.io/design-tools/`

### Design System

- **Interactive Gradient Background**: Animated SVG orbs with mouse interaction
- **Liquid Glass Cards**: Glassmorphism with backdrop-filter blur
- **All-White Text**: Consistent white text on dark gradient
- **Dialtone Components**: DtButton, DtCard, DtStack, DtLink, etc.

### Routing

- Hash-based routing (`createWebHashHistory`) for GitHub Pages compatibility
- Base path: `/design-tools/` (configured via `VITE_BASE` env var)
- Dynamic base path calculation for PR previews

---

## Development Workflow

### Commands

```bash
# Development
npm run dev           # Start dev server + generate catalog

# Build
npm run build         # Production build + generate catalog

# Generation Tasks
npm run generate:catalog    # Generate tools.json from READMEs
npm run package:skills      # Package skills to individual ZIPs
npm run convert:docs        # Convert markdown docs to JSON
npm run generate:all        # Run all generation tasks
```

### File Watching

The following files are **auto-generated** and should not be edited manually:
- `public/tools.json` - Generated from tool READMEs
- `public/docs/*.json` - Generated from markdown files
- `public/downloads/skills/*.zip` - Generated from skill directories

To update these, modify the source files and run the appropriate generate script.

### Adding New Tools

1. Create tool directory in root (e.g., `new-tool/`)
2. Add `README.md` with standard structure
3. Script will auto-detect and add to catalog
4. Add route in `src/router/index.js`
5. Add card configuration in `src/views/Home.vue`

---

## Claude Skills

This repository includes 14 portable, framework-agnostic Claude Code skills in `claude-skills/.claude/skills/`:

### Available Skills

**Code Quality** (4):
- `code-comment-standards` - Comment quality enforcement
- `debug-logger-enforcer` - Centralized debug logging patterns
- `frontend-dev-guidelines` - Vue 3 + Dialtone best practices
- `code-reuse-enforcer` - USE → IMPROVE → ADD philosophy

**Architecture** (2):
- `component-dependency-enforcer` - Shared component isolation
- `dialtone-patterns` - Dialtone + MCP tools usage

**Development Workflow** (4):
- `commit-message-helper` - Conventional commit messages
- `doc-sync-enforcer` - Keep docs in sync with code
- `houston-enforcer` - Houston CLI usage patterns
- `step-by-step-execution` - Methodical implementation

**Specialized** (4):
- `d3-visualization` - D3.js patterns and best practices
- `log-signal-analyzer` - Log signal-to-noise analysis
- `project-planning` - Structured plan documents
- `skill-developer` - Create new Claude Code skills

### Using Skills in This Repo

Skills are **already available** in this repository. They'll automatically activate based on their trigger patterns.

### Distributing Skills

Skills are packaged as individual ZIPs for easy distribution:
```
https://dialpad.github.io/design-tools/downloads/skills/{skill-name}.zip
```

See `claude-skills/README.md` for installation instructions.

---

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

### Workflow

```bash
# 1. Create feature branch
git checkout -b tool-name/feature-description

# 2. Make changes
# - Update relevant tool
# - Update documentation
# - Test locally

# 3. Run generation (if needed)
npm run generate:all

# 4. Test build
npm run build

# 5. Create PR
# Title: "type: TOOL-NAME description"
```

---

## Deployment

### GitHub Pages

**Main Site**: Deploys from `main` branch to root
**PR Previews**: Deploy to `pr-preview/pr-{number}/`

### CI/CD

- `.github/workflows/deploy.yml` - GitHub Pages deployment
- `.github/workflows/release.yml` - Semantic versioning

---

## Troubleshooting

### Build Fails with 401 on Dialtone Package

**Solution**: Ensure workflow has `packages: read` permission
```yaml
permissions:
  contents: write
  packages: read
```

### Tools.json Not Updating

**Solution**: Run generation manually
```bash
npm run generate:catalog
```

### Skills ZIPs Out of Date

**Solution**: Regenerate packages
```bash
npm run package:skills
```

### Local Dev Server Issues

**Solution**: Clear cache and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## Reference

- **Dialtone**: https://dialtone.dialpad.com
- **Vue 3**: https://vuejs.org
- **Vite**: https://vitejs.dev
- **GitHub Pages**: https://dialpad.github.io/design-tools/
