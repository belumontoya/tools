import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'
import { loadTheme, watchSystemThemeChange } from "./utils/theme";

// Enable debug mode in development
if (import.meta.env.DEV) {
  window.DEBUG_MODE = true;
}

loadTheme();
watchSystemThemeChange();

createApp(App).use(router).mount('#app')