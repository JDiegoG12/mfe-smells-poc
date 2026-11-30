import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'b',
  exposes: {
    './B': './src/b.ts',
  },
  remotes: {
    c: 'c@http://localhost:4016/c/1.0.0/mf-manifest.json',
    d: 'd@http://localhost:4017/d/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
