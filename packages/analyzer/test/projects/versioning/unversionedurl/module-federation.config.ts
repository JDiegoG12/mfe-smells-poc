import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'unversionedurl',
  exposes: {
    './Unversionedurl': './src/unversionedurl.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
