const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SKILLS_DIR = path.join(__dirname, '../claude-skills/.claude/skills');
const OUTPUT_DIR = path.join(__dirname, '../public/downloads/skills');

function packageSkills() {
  console.log('Packaging Claude Skills...');

  if (!fs.existsSync(SKILLS_DIR)) {
    console.warn('Skills directory not found:', SKILLS_DIR);
    return;
  }

  const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  skillDirs.forEach(skillName => {
    const skillPath = path.join(SKILLS_DIR, skillName);
    const zipPath = path.join(OUTPUT_DIR, `${skillName}.zip`);

    try {
      execSync(`cd "${SKILLS_DIR}" && zip -r "${zipPath}" "${skillName}" -q`);
      console.log(`  ✓ Packaged ${skillName}`);
    } catch (error) {
      console.error(`  ✗ Failed to package ${skillName}:`, error.message);
    }
  });

  console.log(`✓ Packaged ${skillDirs.length} skills to ${OUTPUT_DIR}`);
}

packageSkills();
