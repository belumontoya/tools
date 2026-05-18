import fs from "fs";

// ✅ Function to insert component into an existing Vue file
export function insertComponentIntoVueFile(vueFilePath, componentName, tag, importStatement) {
    if (!fs.existsSync(vueFilePath)) {
        console.error(`❌ Error: Vue file not found at ${vueFilePath}`);
        return;
    }

    let content = fs.readFileSync(vueFilePath, "utf-8");

    // ─── Bail out if the magic flags aren’t in the template ────────────
    const hasTags    = content.includes("__ADD_TAGS__");
    const hasImports = content.includes("__ADD_IMPORTS__");
    const hasExports = content.includes("__ADD_EXPORTS__");

    if (!hasTags || !hasImports || !hasExports) {
        console.error("❌ This file does not support automatic component insertion.");
        return false;
    }

    // ─── 1) TAGS ───────────────────────────────────────────────────────────
    if (content.includes("__ADD_TAGS__")) {
        content = content.replace(
            "__ADD_TAGS__",
            `  ${tag}\n  __ADD_TAGS__`
        );
    }

    // ─── 2) IMPORTS ────────────────────────────────────────────────────────
    if (content.includes("__ADD_IMPORTS__")) {
        if (!content.includes(importStatement)) {
            content = content.replace(
                "__ADD_IMPORTS__",
                `${importStatement}\n__ADD_IMPORTS__`
            );
        }
    }


    // ─── 3) EXPORTS ────────────────────────────────────────────────────────

    if (content.includes("__ADD_EXPORTS__")) {
        // Only look at what’s already inside the components block
        const exportSectionRe = /components:\s*\{([\s\S]*?)__ADD_EXPORTS__/;
        const m = content.match(exportSectionRe);
        if (m) {
            const existingExports = m[1];
            if (!existingExports.includes(componentName)) {
                content = content.replace(
                    "__ADD_EXPORTS__",
                    `    ${componentName},\n    __ADD_EXPORTS__`
                );
            }
        }
    }
    // ✅ Step 4: Save the modified file
    fs.writeFileSync(vueFilePath, content, "utf-8");
    console.log(`✅ Inserted ${componentName} into ${vueFilePath}`);
    return true;
}
