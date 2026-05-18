import fs from "fs";
import path from "path";
import { SRC_ROOT } from "./paths.js";

const COMPONENTS_FILE = path.join(SRC_ROOT, "data", "dialtone-components.json");

// ✅ Function to load Dialtone component categories from JSON
export function loadComponents() {
    if (!fs.existsSync(COMPONENTS_FILE)) {
        console.error(`❌ Error: Components file not found at ${COMPONENTS_FILE}`);
        process.exit(1);
    }

    const rawData = fs.readFileSync(COMPONENTS_FILE, "utf-8");
    return JSON.parse(rawData);
}
