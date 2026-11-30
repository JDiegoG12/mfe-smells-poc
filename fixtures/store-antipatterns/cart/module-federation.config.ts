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
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
    'react-dom': { singleton: true, requiredVersion: '19.3.1' },
  },
});
