#!/usr/bin/env node

import { Command } from 'commander';
import { checkForUpdates } from '../src/checkForUpdates.js';
import { initiateHouston } from '../src/houstonWorkflow.js';
import { cleanChanges } from '../src/cleanChanges.js';
import { findFiles } from '../src/workflows/findFiles.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import {enableTestingMode} from "../src/testing/enableTestingMode.js";
import {disableTestingMode} from "../src/testing/disableTestingMode.js";

import dotenv from 'dotenv';
import { webifyFigmaComponent } from '../src/commands/webifyFigmaComponent.js';
import { setupGitWorkflow } from '../src/workflows/setupGitWorkflow.js';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pkg = JSON.parse(readFileSync(path.join(__dirname, '../package.json')));

const program = new Command();

async function main() {
    // Check for updates before running any command
    await checkForUpdates(pkg);

    program
        .name('houston')
        .description('Houston CLI tool to create Vue projects in the Design Studio')
        .version(pkg.version);

    program
        .command('launch')
        .description('Launch Houston to create or add things inside the Design Studio')
        .action(() => {
            initiateHouston();
        });

    program
        .command('clean')
        .description('Revert all changes made by Houston')
        .action(() => {
            cleanChanges();
        });

    program
        .command('find')
        .description('Find a prototype Vue file by name')
        .argument('<searchTerm>', 'Search term to find in prototype names')
        .action((searchTerm) => {
            findFiles(searchTerm);
        });

    program
        .command("testing-mode")
        .description("Enable or disable Houston testing mode")
        .argument("[mode]", "Specify 'on' to create testing structure or 'off' to remove it")
        .action((mode) => {
            if (mode === "on") {
                enableTestingMode();
            } else if (mode === "off") {
                disableTestingMode();
            } else {
                console.log("Invalid option. Use 'houston testing-mode on' to create, or 'houston testing-mode off' to remove.");
            }
        });

    program
        .command('webify <componentName>')
        .description('Fetch Figma component props and save as a JSON file')
        .requiredOption('-f, --figma <figmaUrl>', 'Figma component URL')
        .action(async (componentName, options) => {
            const figmaUrl = options.figma;
            if (!figmaUrl) {
                console.error('❌ Please provide the Figma URL with --figma or -f');
                return;
            }
            try {
                await webifyFigmaComponent(componentName, figmaUrl);
            } catch (err) {
                console.error('❌', err.message);
            }
        });

    program
        .command('github')
        .description('Set up GitHub workflow (create branch, commit, push)')
        .action(async () => {
            try {
                await setupGitWorkflow();
            } catch (error) {
                console.error('❌', error.message);
            }
        });

    program.parse(process.argv);
}

main();
