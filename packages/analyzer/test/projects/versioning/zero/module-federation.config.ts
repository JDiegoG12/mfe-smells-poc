import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'zero',
  exposes: {
    './Zero': './src/zero.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
