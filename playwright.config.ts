import { defineConfig } from '@playwright/test'

// Phones come first. "phone" behaves like an Android phone (touch, 3x pixels, mobile browser),
// and "small-phone" is the narrow end. Edge, already on Windows, avoids any browser download.
export default defineConfig({
  testDir: './tests',
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'msedge',
    locale: 'ar-LB',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    },
    {
      name: 'small-phone',
      use: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    // Built from the test menu into its own folder, so dist/ stays the real site.
    command: 'npx vite build --mode test --outDir dist-test && npx vite preview --outDir dist-test --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
})
