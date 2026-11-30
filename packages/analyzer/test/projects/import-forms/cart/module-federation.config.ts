import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'cart',
  exposes: {
    './MiniCart': './src/minicart.ts',
    './CartPage': './src/cartpage.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
