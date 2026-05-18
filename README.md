# Belu's Tools

Developer tools by Belu Montoya (belu.montoya@dialpad.com).

## Available Tools

### 1. Houston CLI
CLI tool for scaffolding Vue prototypes in Design Studio.
[Documentation](./houston-cli/README.md)

```bash
npm install -g houston-cli
houston launch
```

### 2. Claude Skills
Portable AI workflows for any codebase. Download individual ZIPs — no repo cloning needed.
[Documentation](./claude-skills/README.md)

**Quick Install**:
```bash
# Download skill ZIP
curl -L https://dialpad.github.io/belus-tools/downloads/skills/dialtone-patterns.zip -o skill.zip

# Extract to your project
unzip skill.zip -d .claude/skills/ && rm skill.zip
```

## Quick Start

```bash
git clone git@github.com:dialpad/belus-tools.git
cd belus-tools/houston-cli && npm install
```

## Documentation

- [Houston CLI](./houston-cli/README.md)
- [Claude Skills](./claude-skills/README.md)
- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Contributing](./CONTRIBUTING.md)

## Repository Structure

```
belus-tools/
├── houston-cli/         # Vue scaffolding CLI
├── claude-skills/       # Claude Code workflows
└── src/                 # Web app (browse & download tools)
```

## Maintenance

**Owner:** Belu Montoya (belu.montoya@dialpad.com)

## Support

GitHub Issues | belu.montoya@dialpad.com
