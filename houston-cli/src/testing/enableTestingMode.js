import fs from "fs";
import path from "path";

export function enableTestingMode() {
    const projectRoot = process.cwd();
    const testingPath = path.join(projectRoot, "testing");

    // ─── 1) Create directory structure ────────────────────────────────────────
    const structure = [
        "testing/src/prototypes",
        "testing/src/data",
    ];
    structure.forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

    

    // ─── 3) dialtone-components.json for loadComponents() ────────────────────
    const realJson = path.join(projectRoot, "src/data/dialtone-components.json");
    const testJson = path.join(testingPath, "src/data/dialtone-components.json");

    if (fs.existsSync(realJson)) {
        // copy the real one
        fs.copyFileSync(realJson, testJson);
    } else if (!fs.existsSync(testJson)) {
        // create an empty stub
        fs.writeFileSync(testJson, JSON.stringify({}, null, 2), "utf-8");
    }

    

    console.log("✅ Houston Testing Mode enabled. Testing structure created.");
}
