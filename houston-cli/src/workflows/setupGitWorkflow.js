import inquirer from 'inquirer';
import chalk from 'chalk';
import {
    getCurrentBranch,
    hasUncommittedChanges,
    createAndSwitchBranch,
    commitChanges,
    pushToRemote,
    git
} from '../utils/gitHelpers.js';

export async function setupGitWorkflow() {
    console.log(chalk.blue('🚀 Setting up your Git workflow\n'));

    try {
        // Check current branch
        const currentBranch = await getCurrentBranch();
        console.log(chalk.green(`✓ Currently on branch: ${currentBranch}`));

        // Ask if user wants to create a new branch
        const { shouldCreateBranch } = await inquirer.prompt([{
            type: 'confirm',
            name: 'shouldCreateBranch',
            message: `Would you like to create a new branch? (Current: ${currentBranch})`,
            default: true
        }]);

        let branchName = currentBranch;
        
        if (shouldCreateBranch) {
            const { newBranchName } = await inquirer.prompt([{
                type: 'input',
                name: 'newBranchName',
                message: 'Enter new branch name (e.g., feature/my-feature):',
                validate: input => {
                    if (!input.trim()) return 'Branch name is required';
                    return true;
                }
            }]);

            branchName = newBranchName.trim();
            await createAndSwitchBranch(branchName);
            console.log(chalk.green(`✓ Switched to new branch: ${branchName}`));

            // Create initial commit on new branch
            try {
                await git('commit --allow-empty -m "Initial commit on new branch"');
                console.log(chalk.green('✓ Created initial commit'));
            } catch (error) {
                // If there are staged changes, commit them
                const hasChanges = await hasUncommittedChanges();
                if (hasChanges) {
                    console.log(chalk.yellow('⚠️  You have uncommitted changes.'));
                    const { commitMessage } = await inquirer.prompt([{
                        type: 'input',
                        name: 'commitMessage',
                        message: 'Commit message:',
                        default: 'Initial commit',
                        validate: input => input.trim() ? true : 'Commit message cannot be empty'
                    }]);
                    await commitChanges(commitMessage);
                }
            }
        }

        // Push to GitHub
        console.log(chalk.blue('\nPushing to GitHub...'));
        await pushToRemote(branchName);
        
        console.log(chalk.green('\n✓ Done!'));
        console.log(chalk.blue('\nSteps completed:'));
        if (shouldCreateBranch) {
            console.log(chalk.cyan('1. Created new branch'));
            console.log(chalk.cyan('2. Switched from master to new branch'));
            console.log(chalk.cyan('3. Created initial commit'));
            console.log(chalk.cyan('4. Pushed new branch to GitHub'));
        } else {
            console.log(chalk.cyan('1. Pushed changes to GitHub'));
        }
        console.log(chalk.blue('\nNow you can start coding!'));

    } catch (error) {
        console.error(chalk.red('\n❌ Error:'), error.message);
        
        if (error.message.includes('not a git repository')) {
            console.log(chalk.yellow('\nFirst, initialize a git repository:'));
            console.log(chalk.cyan('  git init'));
            console.log(chalk.cyan('  git add .'));
            console.log(chalk.cyan('  git commit -m "Initial commit"\n'));
        } else if (error.message.includes('remote')) {
            console.log(chalk.yellow('\nMake sure you have:'));
            console.log(chalk.cyan('1. A GitHub repository'));
            console.log(chalk.cyan('2. Run: git remote add origin <your-repo-url>'));
        }
    }
}

export default setupGitWorkflow;
