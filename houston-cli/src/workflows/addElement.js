import chalk from 'chalk';
import inquirer from "inquirer";
import fs from "fs";
import path from "path";
import autocompletePrompt from "inquirer-autocomplete-prompt";
import { loadComponents } from "../utils/loadComponents.js";
import { insertComponentIntoVueFile } from "../utils/insertComponentIntoVue.js";

import { PROTOTYPE_OUT_DIR } from "../utils/paths.js";

inquirer.registerPrompt("autocomplete", autocompletePrompt);

export async function addElement() {
    const fileType = "Prototype";
    const OUT_DIR = PROTOTYPE_OUT_DIR;

    // 2️⃣ Do you already have the file?
    const { hasFile } = await inquirer.prompt({
        type: "confirm",
        name: "hasFile",
        message: `Do you already have a ${fileType}.vue to work on?`,
        default: false,
    });

    let vueFilePath;

    if (!hasFile) {
        console.log(chalk.yellow(`Starting ${fileType} creation first…`));
        return false;
    }

    // Prompt for the base name, then find it case-insensitively
    const { baseName } = await inquirer.prompt({
        type: "input",
        name: "baseName",
        message: `Enter the ${fileType} file name (without .vue):`,
        validate: input => input ? true : "Name is required",
    });

    vueFilePath = findVueFile(baseName, OUT_DIR);
    if (!vueFilePath) {
        console.error(chalk.red(`❌ Could not find ${fileType}.vue for "${baseName}" in ${OUT_DIR}`));
        return;
    }
    console.log(chalk.green(`✅ Found ${fileType}: ${vueFilePath}`));

    // 4️⃣ Now let the user pick and insert components
    const allComponents  = loadComponents();
    const componentNames = Object.keys(allComponents);
    let adding = true;

    while (adding) {
        const { selected } = await inquirer.prompt({
            type: "autocomplete",
            name: "selected",
            message: "Select a component to insert:",
            source: async (_, input = "") =>
                componentNames.filter(n => n.toLowerCase().includes(input.toLowerCase())),
        });

        const { tag } = allComponents[selected];
        const importStatement = `import ${selected} from '@dialpad/dialtone/vue3';`;
        console.log(chalk.yellow(`Adding <${tag}/> to ${baseName}.vue…`));
        const ok = insertComponentIntoVueFile(vueFilePath, selected, `<${tag}></${tag}>`, importStatement);
        if (!ok) {
            return false;
        }

        const { addMore } = await inquirer.prompt({
            type: "confirm",
            name: "addMore",
            message: "Add another component?",
            default: false,
        });
        adding = addMore;
    }
    console.log(chalk.green(`🎉 Done adding components to ${baseName}.vue!`));
    return true;
}

// helper: case-insensitive find in OUT_DIR
function findVueFile(baseName, dir) {
    if (!fs.existsSync(dir)) return null;
    const files = fs.readdirSync(dir);
    const match = files.find(f =>
        f.toLowerCase() === `${baseName.toLowerCase()}.vue`
    );
    return match ? path.join(dir, match) : null;
}
