import inquirer from 'inquirer';
import { addElement } from './workflows/addElement.js';
import { createPrototype } from "./workflows/createPrototype.js";

export async function initiateHouston() {
    let done = false;
    while (!done) {
        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'What would you like to do?',
                choices: ['Create Prototype', 'Add component to prototype', 'Exit'],
            },
        ]);

        if (action === 'Create Prototype') {
            await createPrototype();      // existing workflow
            done = true;

        } else if (action === 'Add component to prototype') {
            const ok = await addElement();
            if (ok) done = true;

        } else if (action === 'Exit') {
            console.log("👋  Bye!");
            done = true;
        }
    }
}
