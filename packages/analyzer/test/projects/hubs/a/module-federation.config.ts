import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'a',
  exposes: {
    './A': './src/a.ts',
  },
  remotes: {
    b: 'b@http://localhost:4013/b/1.0.0/mf-manifest.json',
    c: 'c@http://localhost:4014/c/1.0.0/mf-manifest.json',
    d: 'd@http://localhost:4015/d/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
