import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The tests run against a fixed copy of the menu in tests/menu, so whatever the restaurant changes
// in the admin form cannot break them.
const testMenu = {
  find: /^\.\.\/data\/(items|categories|offers|restaurant)\.json$/,
  replacement: fileURLToPath(new URL('./tests/menu/', import.meta.url)) + '$1.json',
}

export default defineConfig(({ mode }) => ({
  // A relative base lets the built site run from any folder on any static host.
  base: './',
  plugins: [react()],
  resolve: { alias: mode === 'test' ? [testMenu] : [] },
}))
