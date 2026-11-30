import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

import moduleFederationConfig from './module-federation.config';

const PORT = 3101;
const BASE_PATH = '/catalog/1.0.0';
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
    title: 'catalog - store-antipatterns',
  },
});
