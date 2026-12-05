import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  use: {
    browserName: 'chromium',
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:5174',
    headless: true,
  },
  webServer: [
    {
      command:
        'rm -f /tmp/take-ownership-e2e.db && TAKE_OWNERSHIP_DB=/tmp/take-ownership-e2e.db uv run uvicorn backend.app.main:app --port 8001',
      url: 'http://127.0.0.1:8001/api/health',
      reuseExistingServer: false,
    },
    {
      command:
        'VITE_BACKEND_URL=http://127.0.0.1:8001 npm --workspace frontend run dev -- --port 5174 --strictPort',
      url: 'http://127.0.0.1:5174',
      reuseExistingServer: false,
    },
  ],
})
