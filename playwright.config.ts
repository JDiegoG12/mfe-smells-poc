import { defineConfig, devices } from '@playwright/test';

/** Micro frontends of each store, with the port offset they listen on. */
const MFE_OFFSETS = { shell: 0, catalog: 1, cart: 2, account: 3, common: 4 } as const;

/** Base path each micro frontend serves its files under, per store. */
const BASE_PATHS = {
  'store-clean': { cart: '/cart/1.0.0' },
  'store-antipatterns': { cart: '/cart' },
} as const;

/**
 * Builds the dev server entries for one store. Playwright waits for the Module
 * Federation manifest of every remote, so a test never starts against a store
 * that is still booting.
 *
 * @param store - Name of the store directory.
 * @param basePort - Port the shell listens on.
 * @returns One web server entry per micro frontend.
 */
function webServersFor(
  store: 'store-clean' | 'store-antipatterns',
  basePort: number,
): { command: string; url: string; reuseExistingServer: boolean; timeout: number }[] {
  return Object.entries(MFE_OFFSETS).map(([name, offset]) => {
    const port = basePort + offset;
    const basePath = name === 'cart' ? BASE_PATHS[store].cart : `/${name}/1.0.0`;
    const target = name === 'shell' ? `${basePath}/` : `${basePath}/mf-manifest.json`;
    return {
      command: `pnpm --filter @${store}/${name} dev`,
      url: `http://localhost:${String(port)}${target}`,
      reuseExistingServer: true,
      timeout: 180_000,
    };
  });
}

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  testIgnore: ['**/global-setup.ts'],
  fullyParallel: false,
  workers: 1,
  retries: 2,
  reporter: [['list']],
  timeout: 120_000,
  expect: { timeout: 20_000 },
  use: { ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  webServer: [...webServersFor('store-clean', 3000), ...webServersFor('store-antipatterns', 3100)],
});
