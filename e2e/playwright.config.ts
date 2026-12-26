import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

if (existsSync('../server/.env')) process.loadEnvFile('../server/.env')

export default defineConfig({
  testDir: './tests',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000' },
  webServer: [
    {
      command: 'npm run start:prod -w server',
      cwd: '..',
      url: 'http://localhost:3001',
      reuseExistingServer: true,
    },
    {
      command: 'npm run start -w client',
      cwd: '..',
      url: 'http://localhost:3000',
      reuseExistingServer: true,
    },
  ],
})
