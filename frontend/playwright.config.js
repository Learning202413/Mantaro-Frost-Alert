import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/visual',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 2,
  timeout: 30000,
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.001,
      animations: 'disabled'
    }
  },
  use: {
    baseURL: 'http://127.0.0.1:4177',
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
    locale: 'es-PE',
    timezoneId: 'America/Lima',
    deviceScaleFactor: 1
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          args: [
            '--disable-gpu',
            '--font-render-hinting=none',
            '--disable-font-subpixel-positioning',
            '--disable-lcd-text'
          ]
        }
      }
    }
  ],
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4177 --strictPort',
    url: 'http://127.0.0.1:4177',
    reuseExistingServer: !process.env.CI,
    timeout: 30000
  }
});
