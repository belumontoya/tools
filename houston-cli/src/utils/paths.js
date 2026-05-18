import fs   from "fs";
import path from "path";
import { fileURLToPath } from 'url';

/**
 * If you ran `houston testing-mode on`, the command creates
 *   testing/src/...
 * Detect that folder so every path helper is redirected there.
 *
 *   repoRoot/
 *     ├─ src/               ← normal mode
 *     └─ testing/
 *         └─ src/           ← testing mode
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const TEMPLATE_DIR = path.join(__dirname, "../templates");

function resolveOutputRoot() {
    const testingRoot = path.join(process.cwd(), "testing", "src");
    return fs.existsSync(testingRoot) ? testingRoot : path.join(process.cwd(), "src");
}

function resolveOutputThumbnails() {
    const testingRoot = path.join(process.cwd(), "testing", "public");
    return fs.existsSync(testingRoot) ? testingRoot : path.join(process.cwd(), "public");
}

function resolvePrototypesRoot() {
    const testingRoot = path.join(process.cwd(), "testing", "prototypes");
    return fs.existsSync(testingRoot) ? testingRoot : path.join(process.cwd(), "prototypes");
}

export const SRC_ROOT = resolveOutputRoot();
export const PUBLIC_ROOT = resolveOutputThumbnails();
const OUT_ROOT = resolveOutputRoot();

// ────────────────────────────────────────────────────────────
// Prototypes
// ────────────────────────────────────────────────────────────
export const PROTOTYPE_OUT_DIR = path.join(SRC_ROOT, "prototypes");

// ────────────────────────────────────────────────────────────
// Less files
// ────────────────────────────────────────────────────────────
export const LESS_PROTO_OUT_DIR = path.join(OUT_ROOT, "styles", "components");