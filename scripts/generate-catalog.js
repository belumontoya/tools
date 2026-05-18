const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, '../public/tools.json');
const SKILLS_DIR = path.join(__dirname, '../claude-skills/.claude/skills');

function findSkillMd(dirPath) {
    try {
        const files = fs.readdirSync(dirPath);
        return files.find(f => f.toLowerCase() === 'skill.md') || null;
    } catch { return null; }
}

function countSkills() {
    if (!fs.existsSync(SKILLS_DIR)) return '?';
    return fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory() && findSkillMd(path.join(SKILLS_DIR, d.name)))
        .length;
}

const TOOLS = [
  {
    id: 'houston-cli',
    name: 'Houston CLI',
    type: 'tool',
    category: 'cli',
    description: 'Launch prototypes in seconds, not hours',
    path: '/houston-cli',
    githubPath: 'https://github.com/belumontoya/belus-tools/tree/main/houston-cli',
    stats: '6 commands • Zero config • Git workflow included'
  },
  {
    id: 'claude-skills',
    name: 'Claude Skills',
    type: 'resource',
    category: 'skills',
    description: 'Automate your dev workflow with AI patterns',
    path: '/claude-skills',
    githubPath: 'https://github.com/belumontoya/belus-tools/tree/main/claude-skills',
    stats: `${countSkills()} skills • Framework-agnostic • Auto-activation`
  }
];

function generateCatalog() {
  console.log('Generating tool catalog...');

  const catalog = {
    tools: TOOLS,
    generated: new Date().toISOString(),
  };

  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(catalog, null, 2));

  console.log(`✓ Generated catalog with ${TOOLS.length} tools`);
  console.log(`  Output: ${OUTPUT_FILE}`);
}

generateCatalog();
