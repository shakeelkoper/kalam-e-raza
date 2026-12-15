// End-to-end tests: one journey per top job in .ui-workflow/research.md (J1 Recite, J2 Understand, J3 Choose).
// They run against the production build, served the way GitHub Pages serves it (base ./, hash routes).
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4174/', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } }, // the main audience reads on a phone
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  // Report a problem is built against a fake Apps Script URL; tests answer it with page.route (report.spec.js)
  webServer: { command: 'VITE_REPORT_URL=https://reports.test/exec npm run build && npx vite preview --port 4174 --strictPort', url: 'http://localhost:4174/', reuseExistingServer: !process.env.CI, timeout: 120000 },
})
