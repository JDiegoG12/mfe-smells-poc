import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'a',
  exposes: {
    './A': './src/a.ts',
  },
  remotes: {
    b: 'b@http://localhost:4002/b/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
