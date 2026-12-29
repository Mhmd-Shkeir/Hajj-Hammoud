import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The tests run against a fixed copy of the menu in tests/menu, so whatever the restaurant changes
// in the admin form cannot break them.
const folder = fileURLToPath(new URL('./tests/menu/', import.meta.url))
const testMenu = [
  { find: /^\.\.\/data\/(categories|offers|restaurant)\.json$/, replacement: folder + '$1.json' },
  { find: /^\.\.\/data\/all-dishes$/, replacement: folder + 'items.json' },
]

export default defineConfig(({ mode }) => ({
  // A relative base lets the built site run from any folder on any static host.
  base: './',
  plugins: [react()],
  resolve: { alias: mode === 'test' ? testMenu : [] },
}))
