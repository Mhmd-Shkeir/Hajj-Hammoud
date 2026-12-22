import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// A relative base lets the built site run from any folder on any static host.
export default defineConfig({ base: './', plugins: [react()] })
