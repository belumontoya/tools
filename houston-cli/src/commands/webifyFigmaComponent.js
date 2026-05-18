import axios from 'axios';
import fs from 'fs';
import { figmaPropTypeMap } from './figmaPropTypeMap.js';

/**
 * Extracts file key and node id from a Figma component URL
 */
function parseFigmaUrl(url) {
    const fileKeyMatch = url.match(/(?:file|design)\/([a-zA-Z0-9-_]+)/);
    const nodeIdMatch = url.match(/node-id=([\d:-]+)/);
    if (!fileKeyMatch || !nodeIdMatch) {
        throw new Error('Invalid Figma URL. Please provide a valid Figma component URL.');
    }
    // Convert dash to colon for node id
    const nodeId = nodeIdMatch[1].replace(/-/g, ':');
    return {
        fileKey: fileKeyMatch[1],
        nodeId
    };
}

/**
 * Fetches component data from Figma API and writes props to a JSON file
 */
export async function webifyFigmaComponent(componentName, figmaUrl) {
    const { fileKey, nodeId } = parseFigmaUrl(figmaUrl);
    const token = process.env.FIGMA_TOKEN;
    if (!token) {
        throw new Error(`FIGMA_TOKEN is not set in your environment variables.

Setup instructions:
1. Copy the environment template: cp .env.example .env
2. Get your Figma token from: https://www.figma.com/developers/api#access-tokens
3. Add your token to .env file: FIGMA_TOKEN=your_actual_token_here
4. Never commit your .env file to version control!`);
    }
    const apiUrl = `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${nodeId}`;
    const response = await axios.get(apiUrl, {
        headers: {
            'X-Figma-Token': token
        }
    });
    const node = response.data.nodes[nodeId]?.document;
    if (!node) {
        throw new Error('Could not find the specified component in Figma.');
    }
    // Only keep id, name, type, and componentPropertyDefinitions
    const cleaned = {
        id: node.id,
        name: node.name,
        type: node.type,
        componentPropertyDefinitions: node.componentPropertyDefinitions || {}
    };
    fs.writeFileSync(`${componentName}.json`, JSON.stringify(cleaned, null, 2));
    // Prepare props for the .js file
    const propsObj = {};
    const propDefs = node.componentPropertyDefinitions || {};
    const propVars = [];
    for (const [rawName, def] of Object.entries(propDefs)) {
        // Clean name: remove # and after, trim
        const displayName = rawName.replace(/#.*$/, '').trim();
        // Remove emoji and spaces for the key, convert to camelCase
        const camelKey = displayName
            .replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F?/gu, '') // remove emoji
            .replace(/[^\w ]/g, '') // remove non-word chars except space
            .replace(/ (.)/g, (_, c) => c.toUpperCase()) // camelCase
            .replace(/^./, c => c.toLowerCase());
        propVars.push(camelKey);
        // Map Figma type to figma.<type> function
        if (!def.type) continue; // skip if no type
        let figmaType = figmaPropTypeMap[def.type.toLowerCase()] || def.type.toLowerCase();
        if (figmaType === 'enum' && def.variantOptions) {
            // Check if all options are true/false (case-insensitive)
            const lowerOpts = def.variantOptions.map(opt => opt.toLowerCase());
            if (lowerOpts.length === 2 && lowerOpts.includes('true') && lowerOpts.includes('false')) {
                // Use boolean structure
                propsObj[camelKey] = `figma.boolean('${displayName}', {\n      true: html\`${camelKey}\`,\n      false: undefined,\n    })`;
            } else {
                // Build options object with lowercase values
                const optionsObj = def.variantOptions.map(opt => `        ${opt.replace(/'/g, "\\'")}: '${opt.toLowerCase()}',`).join('\n');
                propsObj[camelKey] = `figma.enum('${displayName}', {\n${optionsObj}\n      })`;
            }
        } else if (figmaType === 'boolean') {
            propsObj[camelKey] = `figma.boolean('${displayName}', {\n      true: html\`${camelKey}\`,\n      false: undefined,\n    })`;
        } else {
            propsObj[camelKey] = `figma.${figmaType}('${displayName}')`;
        }
    }
    // Build props string for JS file
    const propsStr = Object.entries(propsObj)
        .map(([k, v]) => `    ${k}: ${v},`)
        .join('\n');
    // Build the example function argument list
    const exampleArgs = propVars.join(', ');
    // Create the .js file with the required structure
    const tagName = `dt-${node.name.toLowerCase()}`;
    const jsContent = `import figma, { html } from '@figma/code-connect/html';\n\nfigma.connect(\n  '${figmaUrl}',\n  {\n    props: {\n${propsStr}\n    },\n    example: ({ ${exampleArgs} }) => html` + '`<' + tagName + ' ' + propVars.map(p => '${' + p + '}').join(' ') + ' />`' + `,\n  },\n);\n`;
    fs.writeFileSync(`${componentName}.js`, jsContent);
    console.log(`✅ Saved Figma component data to ${componentName}.json and ${componentName}.js`);
} 