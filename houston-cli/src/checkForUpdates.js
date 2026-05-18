import updateNotifier from 'update-notifier';
import inquirer from 'inquirer';
import { exec } from 'child_process';

/**
 * Checks for updates and prompts the user to update if a new version is available.
 * @param {Object} pkg - The package.json content.
 */
export async function checkForUpdates(pkg) {
    const notifier = updateNotifier({ pkg, updateCheckInterval: 1000 * 60 }); // Daily check

    if (notifier.update) {
        console.log(`\nA new version of Houston CLI is available: ${notifier.update.latest} (current: ${notifier.update.current})`);
        const { shouldUpdate } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'shouldUpdate',
                message: 'Do you want to update Houston CLI before proceeding?',
                default: true,
            },
        ]);

        if (shouldUpdate) {
            console.log('Updating Houston CLI to the latest version...');
            exec(`npm install -g ${pkg.name}`, (err, stdout, stderr) => {
                if (err) {
                    console.error(`Error updating Houston: ${err.message}`);
                } else if (stderr) {
                    console.error(`Error: ${stderr}`);
                } else {
                    console.log(stdout);
                    console.log('Houston CLI has been updated. Please rerun your command.');
                    process.exit(0); // Exit after successful update
                }
            });
        } else {
            console.log('Skipping update. Running the current version.');
        }
    }
}
