import { loadComponents } from "./loadComponents.js";

export function getLayoutComponents() {
    const componentsData = loadComponents();
    return Object.keys(componentsData.LayoutComponents || {}).concat(["No layout component"]);
}
