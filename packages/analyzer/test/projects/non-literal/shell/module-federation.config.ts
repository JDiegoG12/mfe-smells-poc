import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

const CART_URL = 'cart@http://localhost:4100/cart/1.0.0/mf-manifest.json';

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    cart: CART_URL,
  },
});
