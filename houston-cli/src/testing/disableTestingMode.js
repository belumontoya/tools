import fs from "fs";
import path from "path";

export function disableTestingMode() {
    const projectRoot = process.cwd();
    const testingPath = path.join(projectRoot, "testing");
    const logPath     = path.join(projectRoot, ".houston-log");

    let removedAnything = false;


    // 1️⃣ Remove the testing tree
    if (fs.existsSync(testingPath)) {
        fs.rmSync(testingPath, { recursive: true, force: true });
        console.log("🗑️ Houston Testing Mode disabled. Testing structure removed.");
        removedAnything = true;
    } else {
        console.log("⚠️ Testing structure not found.");
    }

    // 2️⃣ Remove the .houston-log if it exists
    if (fs.existsSync(logPath)) {
        fs.unlinkSync(logPath);
        console.log("🗑️ .houston-log file removed.");
        removedAnything = true;
    }

    if (!removedAnything) {
        console.log("ℹ️ Nothing to remove.");
    }
}
