import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'catalog',
  exposes: {
    './ProductList': './src/productlist.ts',
    './ProductCard': './src/productcard.ts',
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1' },
  },
});
