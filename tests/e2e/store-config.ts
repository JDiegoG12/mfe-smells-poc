import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';

/** Stores under test, named after their directory in `fixtures/`. */
export type StoreName = 'store-clean' | 'store-antipatterns';

/** Port offset of each micro frontend from the shell port of its store. */
const MFE_OFFSETS = { shell: 0, catalog: 1, cart: 2, account: 3, common: 4 } as const;

/** Port the shell of each store listens on (contract, section 2.5). */
const SHELL_PORTS: Record<StoreName, number> = {
  'store-clean': 3000,
  'store-antipatterns': 3100,
};

/** How long a preview server of a prebuilt micro frontend is given to start. */
const SERVER_TIMEOUT_MS = 60_000;

/** A Playwright web server entry, as `defineConfig` expects it. */
interface WebServerEntry {
  command: string;
  url: string;
  reuseExistingServer: boolean;
  timeout: number;
}

/**
 * Returns the path a micro frontend serves its files under. Every micro
 * frontend is versioned except `cart` in `store-antipatterns`, whose missing
 * version is one of the intentional anti-patterns of that store.
 *
 * @param store - Store the micro frontend belongs to.
 * @param name - Micro frontend name.
 * @returns The base path, without a trailing slash.
 */
function basePathFor(store: StoreName, name: string): string {
  const isUnversioned = store === 'store-antipatterns' && name === 'cart';
  return isUnversioned ? `/${name}` : `/${name}/1.0.0`;
}

/**
 * Builds the preview server entries for one store. The store must be built
 * beforehand (`rsbuild build`); `rsbuild preview` then serves the static
 * output under the same base paths as the dev server. Playwright waits for the
 * Module Federation manifest of every remote, so a test never starts against
 * a store that is still booting.
 *
 * @param store - Store to serve.
 * @returns One web server entry per micro frontend.
 */
function webServersFor(store: StoreName): WebServerEntry[] {
  return Object.entries(MFE_OFFSETS).map(([name, offset]) => {
    const port = SHELL_PORTS[store] + offset;
    const basePath = basePathFor(store, name);
    const target = name === 'shell' ? `${basePath}/` : `${basePath}/mf-manifest.json`;
    return {
      command: `pnpm --filter @${store}/${name} preview`,
      url: `http://localhost:${String(port)}${target}`,
      reuseExistingServer: true,
      timeout: SERVER_TIMEOUT_MS,
    };
  });
}

/**
 * Creates the Playwright configuration that tests a single store. Running one
 * store at a time keeps only five servers alive, which is what keeps the suite
 * within the memory of a development machine.
 *
 * @param store - Store to test.
 * @returns The Playwright configuration for that store.
 */
export function createStoreConfig(store: StoreName): PlaywrightTestConfig {
  return defineConfig({
    testDir: '.',
    testMatch: 'stores.spec.ts',
    outputDir: `../../test-results/${store}`,
    fullyParallel: false,
    workers: 1,
    retries: 0,
    reporter: [['list']],
    timeout: 30_000,
    expect: { timeout: 10_000 },
    projects: [
      {
        name: store,
        use: {
          ...devices['Desktop Chrome'],
          baseURL: `http://localhost:${String(SHELL_PORTS[store])}`,
          trace: 'retain-on-failure',
        },
      },
    ],
    webServer: webServersFor(store),
  });
}
