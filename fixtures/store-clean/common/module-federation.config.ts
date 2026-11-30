import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'common',
  exposes: {
    './Button': './src/components/button.tsx',
    './PriceTag': './src/components/price-tag.tsx',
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
