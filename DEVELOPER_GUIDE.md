# Developer Guide

Technical guide for design-tools monorepo.

## Table of Contents

- [Monorepo Architecture](#monorepo-architecture)
- [Getting Started](#getting-started)
- [Sparse-Checkout Workflow](#sparse-checkout-workflow)
- [Development Environment Setup](#development-environment-setup)
- [Development Workflow](#development-workflow)
- [Tool-Specific Development](#tool-specific-development)
- [Testing Strategies](#testing-strategies)
- [Deployment Patterns](#deployment-patterns)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)

## Monorepo Architecture

Structure centralizes tools while maintaining independence. Tools do not share code or dependencies. Each tool: independent deployment, versioning, maintenance.

Directory structure:
```
design-tools/
├── CONTRIBUTING.md
├── DEVELOPER_GUIDE.md
├── README.md
├── houston-cli/         # Independent
├── css-converter/       # Independent
├── gcp-functions/       # Independent
└── claude-skills/       # Independent
```

Principles:
- Root-level tool directories
- Own README and dependencies
- No shared code (documentation patterns excepted)
- Sparse-checkout support

## Getting Started

Prerequisites:
- Node.js 20+, Git 2.25+, npm/pnpm
- GCP Functions: gcloud CLI (`brew install google-cloud-sdk`)

**Option 1: Clone Entire Repo**
```bash
git clone git@github.com:dialpad/design-tools.git
cd design-tools/houston-cli && npm install
```

**Option 2: Sparse-Checkout**
```bash
git clone --filter=blob:none --no-checkout git@github.com:dialpad/design-tools.git
cd design-tools
git sparse-checkout set houston-cli
git checkout main
cd houston-cli && npm install
```

## Sparse-Checkout Workflow

Clone specific subdirectory only. Faster clones, less disk space, focused work.

**Initial Setup:**
```bash
git clone --filter=blob:none --no-checkout git@github.com:dialpad/design-tools.git
cd design-tools
git sparse-checkout init --cone
git sparse-checkout set houston-cli
git checkout main
```

**Multiple Tools:**
```bash
git sparse-checkout add css-converter      # Add tool
git sparse-checkout list                   # List paths
git sparse-checkout disable                # Check out everything
```

**Switch Tools:**
```bash
git sparse-checkout set gcp-functions      # Replace current with another
```

**Use Cases:**
- Use: Single tool, limited disk, slow connection, focused IDE
- Don't use: Multi-tool changes, root-level doc updates, full repo view needed

## Development Environment Setup

**Houston CLI:**
```bash
cd houston-cli && npm install && npm link
houston launch
```

**CSS Converter:**
```bash
cd css-converter && npm install
npm run dev    # Dev server
npm run build  # Production
```

**GCP Cloud Functions:**
```bash
brew install google-cloud-sdk
gcloud auth login
gcloud config set project dp-ux-engineering
cd gcp-functions/callGpt && npm install && npm start
```

**Claude Skills:**
No installation. Copy skills to target repos.

## Development Workflow

```bash
# 1. Create feature branch
git checkout -b tool-name/feature-description

# 2. Make changes
cd houston-cli
npm run test  # or npm start / npm run dev

# 3. Update docs (README.md, CHANGELOG.md)

# 4. Commit
git add .
git commit -m "feat: TOOL-NAME description"

# 5. Push and PR
git push origin houston-cli/add-new-template
```

## Tool-Specific Development

### Houston CLI

Architecture: Commander.js, Prompts library, `src/templates/`, `src/commands/`

Add command:
```bash
touch src/commands/myCommand.js
# Implement, register in bin/houston.js, test, update README
```

Testing:
```bash
houston testing-mode on
houston launch  # Test in sandbox
houston testing-mode off
```

### CSS Converter

Architecture: Vue 3, Vite, `src/staticMappings.js`, `src/components/CssConverter.vue`

Update tokens:
```javascript
// src/staticMappings.js
export const colorTokens = { '#color': 'd-fc-token' };
export const spacingScale = { '12px': 'd-m-3' };
```

Test: `npm run dev` → http://localhost:5173

### GCP Cloud Functions

Architecture: Node.js 20, Gen2, us-central1, dp-ux-engineering

Function structure:
```javascript
exports.yourFunction = async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  const { param } = req.body;
  if (!param) return res.status(400).json({ error: 'param required' });
  try {
    const result = await yourLogic(param);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: 'Internal error' });
  }
};
```

Local test:
```bash
npm install -g @google-cloud/functions-framework
functions-framework --target=yourFunction --port=8080
curl -X POST http://localhost:8080 -H "Content-Type: application/json" -d '{"param":"value"}'
```

Deploy:
```bash
gcloud functions deploy yourFunction --gen2 --runtime nodejs20 --trigger-http --allow-unauthenticated --region us-central1 --entry-point yourFunction --source . --timeout=60s --memory=512MB
```

### Claude Skills

Architecture: YAML configuration, Markdown docs, no executable code

Create skill:
```bash
cd claude-skills/skills && mkdir my-new-skill
cat > my-new-skill/skill.yaml << 'EOF'
name: my-new-skill
description: Brief description
triggers:
  keywords: ["keyword1", "keyword2"]
  intent_patterns: ["when user wants to..."]
  file_patterns: ["src/**/*.vue"]
EOF
```

Test: Copy to test repository, verify with Claude Code.

## Testing Strategies

**Houston CLI:**
```bash
npm test
npm test -- src/commands/launch.test.js
houston testing-mode on && houston launch && houston testing-mode off
```

**CSS Converter:**
```bash
npm test && npm run test:coverage
npm run dev  # Manual test all conversion paths
```

**GCP Functions:**
```bash
gcloud functions deploy funcName --env-vars-file=.env.staging
curl -X POST https://region-project.cloudfunctions.net/funcName -H "Content-Type: application/json" -d '{"test":"data"}'
gcloud functions logs read funcName --limit 50
```

**Claude Skills:**
Copy to test repo, verify triggers with Claude Code

**Isolation Testing:**
```bash
git clone --filter=blob:none --no-checkout git@github.com:dialpad/design-tools.git test-isolation
cd test-isolation && git sparse-checkout set your-tool && git checkout main
cd your-tool && npm install && npm test && npm start
```

## Deployment Patterns

**Houston CLI (npm):**
```bash
npm version patch && npm publish --access public
git tag v1.2.3 && git push origin v1.2.3
```

**CSS Converter (GitHub Pages):**
```bash
npm run build && cp -r dist/* . && git add . && git commit -m "build: update CSS converter"
git push origin main && cd .. && git subtree push --prefix css-converter origin gh-pages
```

**GCP Functions:**
```bash
gcloud functions deploy functionName --gen2 --runtime nodejs20 --trigger-http --allow-unauthenticated --region us-central1 --entry-point functionName --source . --timeout=60s --memory=512MB
gcloud functions describe functionName --region us-central1
```

**Claude Skills:**
Copy files to target repo, no deployment needed.

## Common Tasks

Update Dialtone tokens:
```bash
vim css-converter/src/staticMappings.js && npm run dev && vim CHANGELOG.md
git commit -m "feat: CSS-CONVERTER add new Dialtone tokens"
```

Add Cloud Function:
```bash
mkdir gcp-functions/newFunction && cd gcp-functions/newFunction
cat > index.js << 'EOF'
exports.newFunction = async (req, res) => { /* Implementation */ };
EOF
npm install && functions-framework --target=newFunction
gcloud functions deploy newFunction [options]
```

Add Houston command:
```bash
touch houston-cli/src/commands/newCommand.js
# Implement, register in bin/houston.js
houston testing-mode on && houston new-command && houston testing-mode off
```

Create skill:
```bash
mkdir claude-skills/skills/my-skill && cd claude-skills/skills/my-skill
cat > skill.yaml << 'EOF'
name: my-skill
triggers: { keywords: ["keyword1"] }
EOF
```

## Troubleshooting

**npm install fails:** `npm cache clean --force && rm -rf node_modules package-lock.json && npm install`

**Sparse-checkout broken:** `git sparse-checkout disable && git sparse-checkout init --cone && git sparse-checkout set your-tool`

**GCP deployment fails:** `gcloud auth list && gcloud config get-value project && gcloud functions logs read functionName --limit 50`

**Houston not found:** `npm unlink -g && npm link`

**CSS build fails:** `rm -rf dist node_modules/.vite && npm run build`

**Debug logs:**
- Houston: `DEBUG=houston:* houston command`
- GCP: `gcloud functions logs read funcName --follow`
- CSS: Vue devtools in browser

**Support:** Tool README → GitHub Issues → #uxe-team Slack
