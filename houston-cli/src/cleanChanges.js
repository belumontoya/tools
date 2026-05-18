import fs from 'fs';
import inquirer from 'inquirer';
import path from 'path';

/**
 * Reverts all changes tracked in the Houston log file.
 */
export async function cleanChanges() {
    const projectRoot = process.cwd();
    const LOG_FILE = path.join(projectRoot, '.houston-log.json');

    if (!fs.existsSync(LOG_FILE)) {
        console.log('No changes to revert.');
        return;
    }

    const log = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8'));
    const { confirmClean } = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'confirmClean',
            message: 'Do you want to remove all changes made by Houston?',
            default: false,
        },
    ]);

    if (!confirmClean) {
        console.log('Clean operation aborted.');
        return;
    }

    // Delete created files
    log.created.forEach((file) => {
        if (fs.existsSync(file)) {
            fs.unlinkSync(file);
            console.log(`Deleted: ${file}`);
        }
    });

    // Revert modified files
    log.modified.forEach((file) => {
        const backupPath = `${file}.backup`;
        if (fs.existsSync(backupPath)) {
            fs.copyFileSync(backupPath, file);
            fs.unlinkSync(backupPath); // Remove the backup after restoring
            console.log(`Restored: ${file}`);
        }
    });

    // Remove the log file
    fs.unlinkSync(LOG_FILE);
    console.log('All changes reverted successfully.');
}