import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    a: 'a@http://localhost:4009/a/1.0.0/mf-manifest.json',
    b: 'b@http://localhost:4010/b/1.0.0/mf-manifest.json',
    c: 'c@http://localhost:4011/c/1.0.0/mf-manifest.json',
    d: 'd@http://localhost:4012/d/1.0.0/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
