import { loadComponents } from "./loadComponents.js";

// ✅ Function to return the available component categories
export function getComponentCategories() {
    return Object.keys(loadComponents());
}
