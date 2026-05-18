import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import * as path from 'path'

// Compute base path for GitHub Pages project sites.
// Prefer explicit VITE_BASE when provided; otherwise, if building in CI for Pages,
// derive "/<repo>/" from GITHUB_REPOSITORY. Fallback to "/" for local dev.
const explicitBase = process.env.VITE_BASE
const repoName = process.env.GITHUB_REPOSITORY?.split('/').pop()
const isPagesBuild = process.env.GITHUB_PAGES === 'true'
const computedBase = explicitBase || (isPagesBuild && repoName ? `/${repoName}/` : '/')

export default defineConfig({
  plugins: [vue()],
  base: computedBase,
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})