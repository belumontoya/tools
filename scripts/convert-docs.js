const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const OUTPUT_DIR = path.join(__dirname, '../public/docs');

const DOC_FILES = [
  // Tools
  'gcp-functions/callGpt/README.md',
  'gcp-functions/copyWriter/README.md',
  'gcp-functions/claudeHandler/README.md',
  'gcp-functions/README.md',
  'houston-cli/README.md',
  'css-converter/README.md',

  // Resources
  'claude-skills/README.md',

  // Sandboxes
  'sandboxes/design-studio/README.md',
  'sandboxes/beacon-app/README.md',

  // AI Agents
  'ai-agents/custom-gpts/README.md',
  'ai-agents/custom-gems/README.md',
  'ai-agents/custom-rovos/README.md',
  'ai-agents/notebooklms/README.md',

  // Project Docs
  'CONTRIBUTING.md',
  'DEVELOPER_GUIDE.md',
];

function convertMarkdownToJson(filePath) {
  const fullPath = path.join(ROOT_DIR, filePath);
  const content = fs.readFileSync(fullPath, 'utf8');

  const lines = content.split('\n');
  const title = lines.find(l => l.startsWith('# '))?.replace('# ', '').trim() || path.basename(filePath, '.md');

  return {
    title,
    content
  };
}

function convertDocs() {
  console.log('Converting documentation to JSON...');

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  DOC_FILES.forEach(filePath => {
    if (!fs.existsSync(path.join(ROOT_DIR, filePath))) {
      console.warn(`  ⚠ ${filePath} not found, skipping`);
      return;
    }

    try {
      const docData = convertMarkdownToJson(filePath);
      const outputName = filePath.replace(/\//g, '-').replace('.md', '.json');
      const outputPath = path.join(OUTPUT_DIR, outputName);

      fs.writeFileSync(outputPath, JSON.stringify(docData, null, 2));
      console.log(`  ✓ ${filePath} → ${outputName}`);
    } catch (error) {
      console.error(`  ✗ Failed: ${filePath}`, error.message);
    }
  });

  console.log(`✓ Converted ${DOC_FILES.length} files`);
}

convertDocs();
