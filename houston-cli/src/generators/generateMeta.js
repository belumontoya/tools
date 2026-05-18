import fs from 'fs';
import path from 'path';
import { logChange } from './logUtils.js';

export function generateMetaFile({ fileName, projectName, status, product, buttonSettings, team, description, figma, componentDir }) {
    const metaPath = path.join(componentDir, `${fileName}.meta.js`);
    const stateImportPath = `@/components/library/${fileName.toLowerCase().replace(/([a-z])([A-Z])/g, '$1-$2')}/state`;

    const metaTemplate = `/* Meta file for ${projectName} */
        ${buttonSettings ? `import { state } from "${stateImportPath}";` : ""}
        
        const ${fileName} = {};
        export default {
          title: "${projectName}",
          showSidebar: false,
          status: '${status}',
          prototypeSettings: ${fileName},
          buttonSettings: ${buttonSettings},
          information: {
            product: '${product}',
            team: [${team.split(',').map(member => `'${member.trim()}'`).join(', ')}],
            description: '${description}',
            figma: '${figma}',
            
          },
        };
    `;

    fs.writeFileSync(metaPath, metaTemplate);
    logChange('created', metaPath);

    console.log(`Meta file created: ${metaPath}`);
}
