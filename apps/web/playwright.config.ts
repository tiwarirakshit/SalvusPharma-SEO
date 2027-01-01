import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.WEB_PORT ?? 3000);
const BASE = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: { baseURL: BASE },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', channel: process.env.PW_CHANNEL } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: BASE,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
