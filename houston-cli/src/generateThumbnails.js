import path from "path";
import fs from "fs";
import {PNG} from "pngjs";

import {PUBLIC_ROOT, SRC_ROOT} from "./utils/paths.js";

export function generatePlaceholderImages(fileName) {

    const lightImagePath = path.join(PUBLIC_ROOT,  'components', 'light', `${fileName}.png`);
    const darkImagePath = path.join(PUBLIC_ROOT, 'components', 'dark', `${fileName}.png`);

    // Ensure directories exist
    fs.mkdirSync(path.dirname(lightImagePath), { recursive: true });
    fs.mkdirSync(path.dirname(darkImagePath), { recursive: true });

    // Generate Light Placeholder Image
    createPlaceholderImage({
        fileName,
        bgColor: [255, 255, 255],
        textColor: [0, 0, 0],
        outputPath: lightImagePath,
    });

    // Generate Dark Placeholder Image
    createPlaceholderImage({
        fileName,
        bgColor: [0, 0, 0],
        textColor: [255, 255, 255],
        outputPath: darkImagePath,
    });

    console.log(`Placeholder images created: ${lightImagePath}, ${darkImagePath}`);
}

function createPlaceholderImage({ fileName, bgColor, textColor, outputPath }) {
    const width = 800;
    const height = 600;
    const fontSize = 32;

    const png = new PNG({ width, height });

    // Fill the background
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (width * y + x) << 2;
            png.data[idx] = bgColor[0]; // Red
            png.data[idx + 1] = bgColor[1]; // Green
            png.data[idx + 2] = bgColor[2]; // Blue
            png.data[idx + 3] = 255; // Alpha
        }
    }

    // Overlay text (centered horizontally and vertically)
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);

    const textLength = fileName.length;
    const charWidth = fontSize / 2;
    const textWidth = textLength * charWidth;

    // Define the starting point for the text
    const textStartX = centerX - Math.floor(textWidth / 2);
    const textStartY = centerY - Math.floor(fontSize / 2);


    for (let y = textStartY; y < textStartY + fontSize; y++) {
        for (let x = textStartX; x < textStartX + textWidth; x++) {
            if (x >= 0 && x < width && y >= 0 && y < height) {
                const idx = (width * y + x) << 2;
                png.data[idx] = textColor[0]; // Red
                png.data[idx + 1] = textColor[1]; // Green
                png.data[idx + 2] = textColor[2]; // Blue
                png.data[idx + 3] = 255; // Alpha
            }
        }
    }

    // Save the PNG file
    png.pack().pipe(fs.createWriteStream(outputPath));
}