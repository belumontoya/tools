import { setTheme } from '@dialpad/dialtone/themes/config';
import DpLight from '@dialpad/dialtone/themes/dp-light';
import DpDark from '@dialpad/dialtone/themes/dp-dark';

let currentTheme = 'light';

export const applyTheme = (theme) => {
    if (theme === 'dark') {
        setTheme(DpDark);
        currentTheme = 'dark';
        localStorage.setItem('theme', 'dark');
    } else {
        setTheme(DpLight);
        currentTheme = 'light';
        localStorage.setItem('theme', 'light');
    }
};

export const toggleTheme = () => {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
};

export const loadTheme = () => {
    // Force dark theme always - required for neutral-white text on gradient background
    applyTheme('dark');
};

export const watchSystemThemeChange = () => {
    // Do nothing - theme is locked to dark mode
};
