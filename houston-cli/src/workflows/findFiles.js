import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import { exec } from 'child_process';
import chalk from 'chalk';
import { PROTOTYPE_OUT_DIR } from '../utils/paths.js';

/**
 * Finds and opens a prototype .vue file.
 * @param {string} searchTerm - The search term to match against prototype files
 */
export async function findFiles(searchTerm) {
    const dir = PROTOTYPE_OUT_DIR;

    if (!fs.existsSync(dir)) {
        console.error(chalk.red('❌ Prototypes directory does not exist:'), chalk.cyan(dir));
        return;
    }

    // 2) collect .vue files matching the search term (case‐insensitive)
    const regex = new RegExp(searchTerm, 'i');
    const matches = fs.readdirSync(dir)
        .filter(f => f.toLowerCase().endsWith('.vue') && regex.test(f));

    if (matches.length === 0) {
        console.log(chalk.yellow(`ℹ️  No prototypes found containing "${searchTerm}".`));
        return;
    }

    // 3) prompt the user to pick one
    const { selected } = await inquirer.prompt({
        type: 'list',
        name: 'selected',
        message: chalk.blue(`${type}s matching "${searchTerm}":`),
        choices: matches.concat(new inquirer.Separator(), 'Cancel'),
    });

    if (selected === 'Cancel') {
        console.log(chalk.yellow('⚠️  Operation canceled.'));
        return;
    }

    // 4) open it
    const filePath = path.join(dir, selected);
    openFile(filePath);
}

/**
 * Opens a file in the default text editor or a specified editor.
 * @param {string} filePath - The path of the file to open.
 * @param {string} selected - The selected file name
 */
function openFile(filePath, selected) {
    if (!fs.existsSync(filePath)) {
        console.log(chalk.yellow('✅ Opening prototype:'), chalk.cyan(selected));
        return;
    }

    const editor = detectEditor();
    if (editor) {
        console.log(chalk.green(`🚀 Opening in ${editor}...`));
        exec(`${editor} "${filePath}"`);
    } else {
        const plat = process.platform;
        const cmd = plat === 'win32'
            ? `start "" "${filePath}"`
            : plat === 'darwin'
                ? `open "${filePath}"`
                : `xdg-open "${filePath}"`;
        console.log(chalk.green('🚀 Opening in default system editor...'));
        exec(cmd);
    }
}

/**
 * Detects the terminal environment and returns the corresponding editor command.
 */

function detectEditor() {
    const e = process.env;
    if (e.VSCODE_PID) return 'code';
    if (e.JETBRAINS_IDE) return 'webstorm';
    return null;
}
