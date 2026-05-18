import { exec } from 'child_process';
import chalk from 'chalk';
import util from 'util';

const execPromise = util.promisify(exec);

async function git(command) {
    try {
        return await execPromise(`git ${command}`);
    } catch (error) {
        console.error(chalk.red(`Error executing git command: ${command}`), error.message);
        throw error;
    }
}

async function getCurrentBranch() {
    try {
        const { stdout } = await git('rev-parse --abbrev-ref HEAD');
        return stdout.trim();
    } catch (error) {
        if (error.stderr && error.stderr.includes('not a git repository')) {
            throw new Error('This is not a git repository. Run: git init');
        }
        throw error;
    }
}

async function hasUncommittedChanges() {
    try {
        const { stdout } = await git('status --porcelain');
        return stdout.trim().length > 0;
    } catch (error) {
        console.error(chalk.red('Error checking for uncommitted changes:'), error.message);
        throw error;
    }
}

async function createAndSwitchBranch(branchName) {
    try {
        await git(`checkout -b ${branchName}`);
        console.log(chalk.green(`✓ Switched to new branch: ${branchName}`));
    } catch (error) {
        console.error(chalk.red(`Error creating branch: ${branchName}`), error.message);
        throw error;
    }
}

async function commitChanges(message) {
    try {
        await git('add .');
        await git(`commit -m "${message}"`);
        console.log(chalk.green('✓ Changes committed'));
    } catch (error) {
        console.error(chalk.red('Error committing changes:'), error.message);
        throw error;
    }
}

async function pushToRemote(branchName) {
    try {
        console.log(chalk.blue('Pushing to GitHub...'));
        await git(`push -u origin ${branchName}`);
        console.log(chalk.green(`✓ Pushed to origin/${branchName}`));
    } catch (error) {
        console.error(chalk.red('Error pushing to GitHub:'), error.message);
        throw error;
    }
}

export {
    getCurrentBranch,
    hasUncommittedChanges,
    createAndSwitchBranch,
    commitChanges,
    pushToRemote,
    git
};
