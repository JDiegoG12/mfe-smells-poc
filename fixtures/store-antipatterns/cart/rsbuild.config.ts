import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

import moduleFederationConfig from './module-federation.config';

const PORT = 3102;
// INTENTIONAL ANTI-PATTERN: no-versioning (see ground-truth.json)
const BASE_PATH = '/cart';
const ASSET_PREFIX = `http://localhost:${String(PORT)}${BASE_PATH}/`;

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    port: PORT,
    base: BASE_PATH,
  },
  dev: {
    assetPrefix: ASSET_PREFIX,
  },
  output: {
    assetPrefix: ASSET_PREFIX,
  },
  html: {
    title: 'cart - store-antipatterns',
  },
});
