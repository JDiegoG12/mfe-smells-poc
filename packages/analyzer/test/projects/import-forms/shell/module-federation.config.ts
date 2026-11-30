import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

// If the analyzer executed this file, the test would see this flag.
(globalThis as Record<string, unknown>)['mfeSmellsConfigExecuted'] = true;

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    cart: 'cart@http://localhost:4030/cart/1.0.0/mf-manifest.json',
    catalog: 'catalog@http://localhost:4031/catalog/1.0.0/mf-manifest.json',
  },
  dts: false,
  shareStrategy: 'loaded-first',
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
