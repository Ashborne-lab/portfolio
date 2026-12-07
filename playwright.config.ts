import { defineConfig, devices } from '@playwright/test';

// Tests run against the static production export in ./out (run `npm run build` first).
export default defineConfig({
  testDir: 'tests',
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: {
    command: 'npx serve out -l 4173 -n',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
  projects: [
    // desktop runs on the real GPU so the WebGL scene is exercised; mobile uses headless
    // SwiftShader, which the site treats as "no hardware WebGL" → exercises the CSS fallback.
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        channel: 'chromium',
        launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] },
      },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
