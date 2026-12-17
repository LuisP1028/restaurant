import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium, defineConfig } from '@playwright/test';

function resolveChromiumExecutablePath(): string | undefined {
  try {
    const defaultPath = chromium.executablePath();
    if (defaultPath && fs.existsSync(defaultPath)) {
      return defaultPath;
    }
  } catch {
    // Fall through to local cache discovery
  }

  const cacheRoot = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  if (!fs.existsSync(cacheRoot)) {
    return undefined;
  }

  const entries = fs.readdirSync(cacheRoot).sort().reverse();

  // Prefer full Google Chrome for Testing binary for reliable WebGL + screenshot rendering
  for (const entry of entries) {
    if (!entry.startsWith('chromium-')) continue;
    const candidates = [
      path.join(
        cacheRoot,
        entry,
        'chrome-mac-arm64',
        'Google Chrome for Testing.app',
        'Contents',
        'MacOS',
        'Google Chrome for Testing',
      ),
      path.join(
        cacheRoot,
        entry,
        'chrome-mac',
        'Chromium.app',
        'Contents',
        'MacOS',
        'Chromium',
      ),
      path.join(cacheRoot, entry, 'chrome-linux', 'chrome'),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  // Fallback to cached headless shell if full browser isn't cached
  for (const entry of entries) {
    if (!entry.startsWith('chromium_headless_shell-')) continue;
    const candidates = [
      path.join(
        cacheRoot,
        entry,
        'chrome-headless-shell-mac-arm64',
        'chrome-headless-shell',
      ),
      path.join(
        cacheRoot,
        entry,
        'chrome-headless-shell-mac-x64',
        'chrome-headless-shell',
      ),
      path.join(cacheRoot, entry, 'chrome-linux', 'headless_shell'),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return undefined;
}

const executablePath = resolveChromiumExecutablePath();

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    launchOptions: {
      executablePath,
      args: [
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--use-gl=angle',
      ],
    },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
