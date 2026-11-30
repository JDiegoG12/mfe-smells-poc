import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'b',
  exposes: {
    './B': './src/b.ts',
  },
  remotes: {
    a: 'a@http://localhost:4001/a/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
