import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

import moduleFederationConfig from './module-federation.config';

const PORT = 3103;
const BASE_PATH = '/account/1.0.0';
const ASSET_PREFIX = `http://localhost:${String(PORT)}${BASE_PATH}/`;

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    port: PORT,
    base: BASE_PATH,
  },
  dev: {
    assetPrefix: ASSET_PREFIX,
    // Compile everything when the server boots. On demand compilation makes the
    // first visit to a screen slow enough to break the end to end tests, which
    // start the ten dev servers of both stores at once.
    lazyCompilation: false,
  },
  output: {
    assetPrefix: ASSET_PREFIX,
  },
  html: {
    title: 'account - store-antipatterns',
  },
});
