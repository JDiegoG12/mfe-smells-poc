import { chromium } from '@playwright/test';

/** Shell URL of each store, which pulls in every remote it composes. */
const SHELL_URLS = ['http://localhost:3000/', 'http://localhost:3100/'];

/** How long a single store is given to serve its first fully composed render. */
const WARMUP_TIMEOUT_MS = 300_000;

/**
 * Warms both stores up before the suite runs.
 *
 * A Rsbuild dev server answers the Module Federation manifest well before it
 * has produced every chunk, so Playwright considers the server ready while a
 * first visit can still take minutes with ten servers booting at once. Loading
 * each shell once here pays that cost outside the tests, which would otherwise
 * fail on a timeout that says nothing about the stores.
 *
 * @returns Nothing.
 */
export default async function globalSetup(): Promise<void> {
  const browser = await chromium.launch();
  try {
    for (const url of SHELL_URLS) {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'commit', timeout: WARMUP_TIMEOUT_MS });
      await page
        .locator('[data-testid="nav-catalog"]')
        .waitFor({ state: 'visible', timeout: WARMUP_TIMEOUT_MS });

      // Visiting every screen compiles the remaining exposed modules too.
      for (const route of ['catalog', 'cart', 'account']) {
        await page.locator(`[data-testid="nav-${route}"]`).click();
        await page
          .locator(`[data-testid="${route}-screen"]`)
          .waitFor({ state: 'visible', timeout: WARMUP_TIMEOUT_MS });
      }

      await page.close();
    }
  } finally {
    await browser.close();
  }
}
