import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    catalog: 'catalog@http://localhost:3001/catalog/1.0.0/mf-manifest.json',
    cart: 'cart@http://localhost:3002/cart/1.0.0/mf-manifest.json',
    account: 'account@http://localhost:3003/account/1.0.0/mf-manifest.json',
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
