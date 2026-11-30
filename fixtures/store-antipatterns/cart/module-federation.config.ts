import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'cart',
  exposes: {
    './CartPage': './src/components/cart-page.tsx',
    './MiniCart': './src/components/mini-cart.tsx',
  },
  remotes: {
    common: 'common@http://localhost:3104/common/1.0.0/mf-manifest.json',
    // INTENTIONAL ANTI-PATTERN: cyclic-dependency (see ground-truth.json)
    catalog: 'catalog@http://localhost:3101/catalog/1.0.0/mf-manifest.json',
  },
  // Remote types are hand written in src/remotes.d.ts, so the generated type
  // archives are redundant; fetching them across remotes slows the dev servers
  // down and fails outright when the remote graph has a cycle.
  dts: false,
  // version-first, the default, loads every remote entry at start-up to negotiate
  // shared versions; with a remote cycle that initialisation waits on itself and
  // the built store renders a blank page. loaded-first only loads what is used.
  shareStrategy: 'loaded-first',
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
    'react-dom': { singleton: true, requiredVersion: '19.3.1' },
  },
});
