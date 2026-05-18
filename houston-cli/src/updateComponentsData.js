import path from "path";
import fs from "fs";
import { SRC_ROOT } from "./utils/paths.js";

export function updateComponentsData(fileName) {
    const dataDir      = path.join(SRC_ROOT, "data");
    const dataFilePath = path.join(dataDir, "components.js");

    if (!fs.existsSync(dataFilePath)) {
        console.error('Error: components.js file not found. Make sure the file exists.');
        return;
    }

    // Read the file content
    let dataContent = fs.readFileSync(dataFilePath, 'utf-8');

    // Find the COMPONENT_LINKS object
    const match = dataContent.match(/export const COMPONENT_LINKS = (\{[\s\S]*?});/);
    if (!match || match.length < 2) {
        console.error('Error: Failed to find COMPONENT_LINKS in components.js.');
        return;
    }

    // Extract the COMPONENT_LINKS object
    const linksContent = match[1];

    let componentsLinks;
    try {
        // Parse the COMPONENT_LINKS object
        componentsLinks = eval(`(${linksContent})`);
    } catch (error) {
        console.error('Error parsing COMPONENT_LINKS:', error);
        return;
    }

    // Check if the fileName already exists
    if (componentsLinks[fileName]) {
        console.log(`Component ${fileName} already exists in COMPONENT_LINKS. No changes made.`);
        return;
    }

    // Add the new entry
    componentsLinks[fileName] = {
        light: `./components/light/${fileName}.png`,
        dark: `./components/dark/${fileName}.png`,
    };

    // Convert the updated COMPONENT_LINKS object back to a string
    const updatedLinks = JSON.stringify(componentsLinks, null, 4)
        .replace(/^\{/, '') // Remove the opening brace
        .replace(/}$/, ''); // Remove the closing brace

    // Replace the original COMPONENT_LINKS content with the updated one
    const updatedContent = dataContent.replace(
        /export const COMPONENT_LINKS = \{[\s\S]*?};/,
        `export const COMPONENT_LINKS = {\n${updatedLinks}\n};`
    );

    // Write the updated content back to the file
    fs.writeFileSync(dataFilePath, updatedContent, 'utf-8');
    console.log(`Added ${fileName} to COMPONENT_LINKS.`);
}