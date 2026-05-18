import fs from 'fs';
import path from 'path';
import { logChange } from './logUtils.js';

import { SRC_ROOT } from "../utils/paths.js";

export function generateLessFile({ fileName, componentDir }) {
    const stylesDir = componentDir
    const componentsLessPath = path.join(SRC_ROOT,'styles', 'components.less');
    const lessFileName = fileName.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase() + '.less';
    const lessFilePath = path.join(stylesDir, lessFileName);

    // Less File Template
    const lessTemplate = `/* Styles for ${fileName} component */\n\n.${fileName.toLowerCase()} {\n  // Add styles here\n}`;
    fs.mkdirSync(stylesDir, { recursive: true });
    fs.writeFileSync(lessFilePath, lessTemplate);
    logChange('created', lessFilePath);

    // Update components.less
    const importLine = `@import "components/${lessFileName}";\n`;
    if (!fs.existsSync(componentsLessPath)) {
        fs.writeFileSync(componentsLessPath, importLine);
        logChange('created', componentsLessPath);
    } else {
        const currentImports = fs.readFileSync(componentsLessPath, 'utf-8');
        if (!currentImports.includes(importLine)) {
            fs.appendFileSync(componentsLessPath, importLine);
            logChange('modified', componentsLessPath);
        }
    }

    console.log(`Less file created: ${lessFilePath}`);
}
