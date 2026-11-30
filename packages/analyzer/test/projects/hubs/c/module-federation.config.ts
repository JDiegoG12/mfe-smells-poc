import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'c',
  exposes: {
    './C': './src/c.ts',
  },
  remotes: {
    d: 'd@http://localhost:4018/d/1.0.0/mf-manifest.json',
    e: 'e@http://localhost:4019/e/1.0.0/mf-manifest.json',
    f: 'f@http://localhost:4020/f/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
