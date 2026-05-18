import fs from "fs";
import path from "path";

const LOG_FILE = path.join(process.cwd(), '.houston-log.json');
export function logChange(type, filePath) {
    const log = fs.existsSync(LOG_FILE) ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8')) : { created: [], modified: [] };

    if (type === 'created' && !log.created.includes(filePath)) {
        log.created.push(filePath);
    } else if (type === 'modified' && !log.modified.includes(filePath)) {
        log.modified.push(filePath);
    }

    fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 4));
}