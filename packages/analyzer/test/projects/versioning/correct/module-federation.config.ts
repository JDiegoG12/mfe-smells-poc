import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'correct',
  exposes: {
    './Correct': './src/correct.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
