import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    absent: 'absent@http://localhost:4021/absent/mf-manifest.json',
    zero: 'zero@http://localhost:4022/zero/0.0.0/mf-manifest.json',
    unversionedurl: 'unversionedurl@http://localhost:4023/unversionedurl/mf-manifest.json',
    correct: 'correct@http://localhost:4024/correct/1.0.0/mf-manifest.json',
    notsemver: 'notsemver@http://localhost:4025/notsemver/latest/mf-manifest.json',
    wrongversion: 'wrongversion@http://localhost:4026/wrongversion/1.0.0/mf-manifest.json',
    nopackage: 'nopackage@http://localhost:4027/nopackage/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
