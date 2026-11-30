import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'nopackage',
  exposes: {
    './Nopackage': './src/nopackage.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
