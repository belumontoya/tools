import chalk from 'chalk';
import inquirer from "inquirer";
import inquirerAutocompletePrompt from 'inquirer-autocomplete-prompt';
import {generateVueFile} from "../generators/generateVue.js";
import {generateMetaFile} from "../generators/generateMeta.js";
import fs from "fs";
import {logChange} from "../generators/logUtils.js";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import fsPromises from "fs/promises";


import { PROTOTYPE_OUT_DIR as OUTPUT_DIR, TEMPLATE_DIR } from "../utils/paths.js";

const PRODUCTS_PATH = path.join(__dirname, '..', 'data', 'products.json');

async function getProducts() {
    try {
        const data = await fsPromises.readFile(PRODUCTS_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

async function addProduct(product) {
    const products = await getProducts();
    if (!products.includes(product)) {
        products.push(product);
        await fsPromises.writeFile(PRODUCTS_PATH, JSON.stringify(products, null, 2));
    }
}

inquirer.registerPrompt('autocomplete', inquirerAutocompletePrompt);



export async function createPrototype() {
    const templateChoices = await getTemplateChoices();
    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'fileName',
            message: 'Enter the file name in PascalCase (e.g., MyNewComponent):',
            validate: input => {
                if (!input) return 'File name is required';
                
                // Check if it's PascalCase (starts with uppercase, no spaces, no special chars except letters/numbers)
                const pascalCaseRegex = /^[A-Z][a-zA-Z0-9]*$/;
                if (!pascalCaseRegex.test(input)) {
                    return 'File name must be in PascalCase (e.g., MyComponent, NewProject). No spaces, dashes, or special characters allowed.';
                }
                
                return true;
            },
        },
        {
            type: 'input',
            name: 'projectName',
            message: 'Enter the project name (e.g., New Project):',
            default: 'New Project',
        },
        {
            type: 'list',
            name: 'status',
            message: 'Select the status of the project:',
            choices: ['Complete', 'In Progress', 'Experiment'],
        },
        {
            type: 'list',
            name: 'product',
            message: 'What product does this prototype belong to?',
            choices: async () => {
                const products = await getProducts();
                return [...products, 'Other'];
            },
        },
        {
            type: 'input',
            name: 'newProduct',
            message: 'Please enter the new product name:',
            when: (answers) => answers.product === 'Other',
            validate: async (input) => {
                if (!input) return 'Product name is required';
                await addProduct(input);
                return true;
            },
        },
        {
            type: 'confirm',
            name: 'buttonSettings',
            message: 'Does it have a button for settings?',
            default: false,
        },
        {
            type: 'confirm',
            name: 'shareSettings',
            message: 'Do you want to share the settings?',
            default: false,
            when: answers => answers.buttonSettings,
        },
        {
            type: "list",
            name: "templateName",
            message: "Choose a starter scaffold:",
            choices: templateChoices
        },
        {
            type: 'input',
            name: 'team',
            message: 'Enter team members (comma-separated):',
            default: '',
        },
        {
            type: 'input',
            name: 'description',
            message: 'Enter a description:',
            default: '',
        },
        {
            type: 'input',
            name: 'figma',
            message: 'Enter the Figma link:',
            default: '',
        },
        
    ]);

    generateFiles(answers);
}

function generateFiles({ fileName, projectName, status, product, newProduct, buttonSettings, shareSettings, team, description, figma, templateName }) {
    const finalProduct = product === 'Other' ? newProduct : product;
    const componentDir = OUTPUT_DIR; //

    generateVueFile({ fileName, templateName, shareSettings, componentDir });

    generateMetaFile({
        fileName,
        projectName,
        status,
        product: finalProduct,
        buttonSettings,
        team,
        description,
        figma,
        componentDir
    });

    if (buttonSettings) {
        const settingsDir = path.join(
            componentDir,
            fileName.toLowerCase().replace(/([a-z])([A-Z])/g, "$1-$2")
        );
        fs.mkdirSync(settingsDir, { recursive: true });

        const stateFilePath = path.join(settingsDir, "state.js");
        const stateTemplate = `import { reactive } from "vue";

export const state = reactive();
`;
        fs.writeFileSync(stateFilePath, stateTemplate);
        logChange("created", stateFilePath);
        console.log(chalk.green(`State file created: ${stateFilePath}`));
    }

    

    console.log(chalk.green(`Project ${projectName} has been created successfully in the Design Studio!`));
}

async function getTemplateChoices() {
    try {
        const files = await fsPromises.readdir(TEMPLATE_DIR);
        return files
            .filter(f => f.endsWith(".vue"))
            .map(f => path.basename(f, ".vue"))
        // guarantee an option for “no environment”
            .sort((a, b) => a.localeCompare(b));
    } catch (err) {
        console.error(chalk.red(`⚠️  Could not read template folder ${TEMPLATE_DIR}`));
        throw err;
    }
}