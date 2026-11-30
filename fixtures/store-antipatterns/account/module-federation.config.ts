import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'account',
  exposes: {
    './AccountPage': './src/components/account-page.tsx',
  },
  remotes: {
    common: 'common@http://localhost:3104/common/1.0.0/mf-manifest.json',
    // INTENTIONAL ANTI-PATTERN: hub-like-dependency (see ground-truth.json)
    catalog: 'catalog@http://localhost:3101/catalog/1.0.0/mf-manifest.json',
    // INTENTIONAL ANTI-PATTERN: no-versioning (see ground-truth.json)
    cart: 'cart@http://localhost:3102/cart/mf-manifest.json',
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
