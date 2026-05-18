#!/bin/bash
set -e

VERSION="1.0.0"
SOURCE_DIR="$(cd "$(dirname "$0")/../.claude" && pwd)"
TARGET_PROJECT="${1:-.}"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Claude Code Resource Installer v${VERSION}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Validation
if [ ! -d "$SOURCE_DIR" ]; then
  echo "❌ Error: .claude/ directory not found at $SOURCE_DIR"
  echo "   Make sure you're running this from the design-tools repository"
  exit 1
fi

if [ ! -d "$TARGET_PROJECT" ]; then
  echo "❌ Error: Target project directory not found: $TARGET_PROJECT"
  echo "   Usage: $0 /path/to/your-project"
  exit 1
fi

# Resolve absolute path
TARGET_PROJECT="$(cd "$TARGET_PROJECT" && pwd)"
TARGET_DIR="$TARGET_PROJECT/.claude"

echo "📍 Source: $SOURCE_DIR"
echo "📍 Target: $TARGET_DIR"
echo ""

# Check if already installed
if [ -d "$TARGET_DIR" ]; then
  EXISTING_VERSION=$(cat "$TARGET_DIR/.version" 2>/dev/null || echo "unknown")
  echo "⚠️  Warning: .claude/ directory already exists"
  echo "   Current version: $EXISTING_VERSION"
  echo "   New version: $VERSION"
  echo ""
  read -p "Overwrite? (y/N): " -n 1 -r
  echo ""
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Installation cancelled"
    exit 0
  fi

  # Backup existing installation
  BACKUP_DIR="$TARGET_PROJECT/.claude.backup.$(date +%Y%m%d_%H%M%S)"
  echo "📦 Backing up existing installation to $BACKUP_DIR"
  cp -r "$TARGET_DIR" "$BACKUP_DIR"
  rm -rf "$TARGET_DIR"
fi

# Copy files
echo "📦 Copying resources..."
cp -r "$SOURCE_DIR" "$TARGET_DIR"

# Check for npm/pnpm
if command -v pnpm &> /dev/null; then
  PKG_MANAGER="pnpm"
elif command -v npm &> /dev/null; then
  PKG_MANAGER="npm"
else
  echo "⚠️  Warning: npm not found. Skipping hook dependency installation."
  echo "   You'll need to run 'npm install' in .claude/hooks/ manually."
  PKG_MANAGER=""
fi

# Install hook dependencies
if [ -n "$PKG_MANAGER" ]; then
  echo "📦 Installing hook dependencies..."
  cd "$TARGET_DIR/hooks" && $PKG_MANAGER install > /dev/null 2>&1
  if [ $? -eq 0 ]; then
    echo "✅ Hook dependencies installed"
  else
    echo "⚠️  Warning: Hook dependency installation failed"
    echo "   You may need to run '$PKG_MANAGER install' in .claude/hooks/ manually"
  fi
fi

# Mark version
echo "$VERSION" > "$TARGET_DIR/.version"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Installation complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 NEXT STEPS:"
echo ""
echo "1. Document your installation:"
echo "   → Create .claude/CUSTOMIZATIONS.md to track project-specific changes"
echo ""
echo "2. Customize skill-rules.json (15-30 min):"
echo "   → Update pathPatterns to match your project structure"
echo "   → Update keywords for your terminology"
echo "   → Edit: $TARGET_DIR/skills/skill-rules.json"
echo ""
echo "3. Customize frontend-dev-guidelines (if Vue 3 project, 20 min):"
echo "   → Replace 'beacon-' prefix with yours"
echo "   → Edit: $TARGET_DIR/skills/frontend-dev-guidelines/SKILL.md"
echo ""
echo "4. Test skill activation:"
echo "   → Open Claude Code in your project"
echo "   → Type: 'I need to add a console.log statement'"
echo "   → Should see debug-logger-enforcer skill suggested"
echo ""
echo "5. Check for updates periodically:"
echo "   → View latest: cat $SOURCE_DIR/.version"
echo "   → View yours: cat $TARGET_DIR/.version"
echo "   → Changelog: $SOURCE_DIR/CHANGELOG.md"
echo ""
echo "📚 Documentation:"
echo "   → Full guide: $TARGET_DIR/HOWTO.md"
echo "   → Contributing: $TARGET_DIR/CONTRIBUTING.md"
echo "   → Setup help: $TARGET_DIR/README.md"
echo ""
