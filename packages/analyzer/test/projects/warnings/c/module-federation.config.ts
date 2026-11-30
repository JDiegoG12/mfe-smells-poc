import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'c',
  exposes: {
    './C': './src/c.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
