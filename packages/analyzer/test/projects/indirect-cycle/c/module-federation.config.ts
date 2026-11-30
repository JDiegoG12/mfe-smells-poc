import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'c',
  exposes: {
    './C': './src/c.ts',
  },
  remotes: {
    a: 'a@http://localhost:4004/a/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
