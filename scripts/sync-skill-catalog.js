const fs = require('fs');
const path = require('path');

const SKILLS_DIR = path.join(__dirname, '../claude-skills/.claude/skills');
const CATALOG_FILE = path.join(__dirname, '../public/landing-content/claude-skills.json');
const DOWNLOAD_BASE = 'https://dialpad.github.io/design-tools/downloads/skills';

function findSkillMd(dirPath) {
    try {
        const files = fs.readdirSync(dirPath);
        return files.find(f => f.toLowerCase() === 'skill.md') || null;
    } catch { return null; }
}

/**
 * Parse YAML frontmatter from a SKILL.md file.
 * Returns { name, description } or null if parsing fails.
 */
function parseFrontmatter(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return null;

    const frontmatter = {};
    match[1].split('\n').forEach(line => {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) return;
        const key = line.slice(0, colonIdx).trim();
        const val = line.slice(colonIdx + 1).trim();
        frontmatter[key] = val;
    });

    return frontmatter;
}

/**
 * Extract the first meaningful sentence from the SKILL.md body
 * (after frontmatter) to use as a whenToUse fallback.
 */
function extractFirstSentence(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const body = content.replace(/^---[\s\S]*?---\s*/, '');
    // Skip headings, blank lines — find first real paragraph
    const lines = body.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-') || trimmed.startsWith('```')) continue;
        // Return first sentence (up to period) or whole line
        const sentence = trimmed.match(/^(.+?\.)\s/);
        return sentence ? sentence[1] : trimmed;
    }
    return null;
}

function syncSkillCatalog() {
    console.log('Syncing skill catalog...');

    if (!fs.existsSync(SKILLS_DIR)) {
        console.warn('  Skills directory not found:', SKILLS_DIR);
        return;
    }

    if (!fs.existsSync(CATALOG_FILE)) {
        console.warn('  Catalog file not found:', CATALOG_FILE);
        return;
    }

    // Read existing catalog
    const catalog = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf-8'));

    // Collect all skill names already in the catalog
    const existingNames = new Set();
    for (const section of catalog.sections) {
        for (const block of section.blocks) {
            if (block.type === 'item-list' && Array.isArray(block.value)) {
                block.value.forEach(item => existingNames.add(item.name));
            }
        }
    }

    // Scan skill directories on disk
    const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);

    // Find missing skills
    const missing = [];
    for (const dirName of skillDirs) {
        if (existingNames.has(dirName)) continue;

        const skillFile = findSkillMd(path.join(SKILLS_DIR, dirName));
        if (!skillFile) continue;

        const skillMd = path.join(SKILLS_DIR, dirName, skillFile);
        const frontmatter = parseFrontmatter(skillMd);
        if (!frontmatter || !frontmatter.name) continue;

        const firstSentence = extractFirstSentence(skillMd);

        missing.push({
            name: frontmatter.name,
            purpose: frontmatter.description || 'No description available.',
            whenToUse: firstSentence || frontmatter.description || 'See SKILL.md for usage details.',
            download: `${DOWNLOAD_BASE}/${frontmatter.name}.zip`
        });
    }

    // Update the skill count in the hero description (always, even if no new skills)
    const totalSkills = skillDirs.filter(d => findSkillMd(path.join(SKILLS_DIR, d))).length;

    if (catalog.hero && catalog.hero.description) {
        catalog.hero.description = catalog.hero.description.replace(
            /\d+ portable AI workflows/,
            `${totalSkills} portable AI workflows`
        );
    }

    if (missing.length === 0) {
        // Still write in case the count changed
        fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2) + '\n');
        console.log(`  ✓ All skills already in catalog — nothing to add (${totalSkills} total skills)`);
        return;
    }

    // Find or create the "Other Skills" section
    const OTHER_SECTION_TITLE = 'Other Skills';
    let otherSection = catalog.sections.find(s => s.title === OTHER_SECTION_TITLE);

    // Insert before "How to Install Skills" if it exists, otherwise append
    if (!otherSection) {
        otherSection = {
            title: OTHER_SECTION_TITLE,
            blocks: [
                {
                    type: 'text',
                    value: 'Recently added skills. Move these to a named category by editing claude-skills.json.'
                },
                {
                    type: 'item-list',
                    value: []
                }
            ]
        };

        const installIdx = catalog.sections.findIndex(s => s.title === 'How to Install Skills');
        if (installIdx !== -1) {
            catalog.sections.splice(installIdx, 0, otherSection);
        } else {
            catalog.sections.push(otherSection);
        }
    }

    // Add missing skills to the item-list block
    const itemListBlock = otherSection.blocks.find(b => b.type === 'item-list');
    if (itemListBlock) {
        itemListBlock.value.push(...missing);
    }

    // Write updated catalog
    fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2) + '\n');

    const names = missing.map(s => s.name).join(', ');
    console.log(`  ⚠ Auto-added ${missing.length} new skill(s) to "${OTHER_SECTION_TITLE}": ${names}`);
    console.log(`  ✓ Catalog updated (${totalSkills} total skills)`);
}

syncSkillCatalog();
