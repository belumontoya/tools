import fs from "fs";
import path from "path";
import { logChange } from "./logUtils.js";
import {TEMPLATE_DIR} from "../utils/paths.js";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function readTemplate(templateName) {
    const p = path.join(TEMPLATE_DIR, `${templateName}.vue`);
    return fs.readFileSync(p, "utf8");
}


export function generateVueFile({ fileName, templateName, shareSettings, componentDir }) {

    const vueRaw = readTemplate(templateName);
    const { imports, lifecycle } = buildSettingsSnippets(fileName, shareSettings);

    // simple placeholder replacement - removed __FILE_NAME__ since Composition API doesn't need component names
    let vueContent = vueRaw
        .replace("__IMPORTS__", imports.trim())
        .replace("__LIFECYCLE__", lifecycle.trim());

    // Handle empty template by commenting out unused placeholders to prevent Vue errors
    if (templateName === 'empty') {
        vueContent = vueContent
            .replace("__ADD_TAGS__", "<!-- Add your components here -->")
            .replace("__ADD_IMPORTS__", "// Add your imports here")
            .replace("__ADD_EXPORTS__", "// Add your component exports here");
    }

    const filePath = path.join(componentDir, `${fileName}.vue`);
    fs.writeFileSync(filePath, vueContent, "utf8");
    logChange("created", filePath);
    console.log(`Vue file created: ${filePath}`);
}

// ---------------------------------------------------------------------------
// settings JS
// ---------------------------------------------------------------------------

function buildSettingsSnippets(fileName, shareSettings) {
    if (!shareSettings)
        return { imports: "", lifecycle: "" };

    const kebab = fileName
        .replace(/([a-z])([A-Z])/g, "$1-$2")
        .toLowerCase();
    const statePath = `@/components/library/${kebab}/state`;

    const imports = `
import { useRoute } from "vue-router";
import { applySettingsToState } from "@/js/helpers";
import { state } from "${statePath}";
`;

    const lifecycle = `
mounted() {
  const route = useRoute();
  const settings = route.query;
  applySettingsToState(settings, state);
},
`;

    return { imports, lifecycle };
}
