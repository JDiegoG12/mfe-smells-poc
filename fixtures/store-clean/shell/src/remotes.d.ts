/**
 * Types for the modules the shell composes over Module Federation. They are
 * hand written because the remotes are built and served separately.
 */
declare module 'catalog/ProductList' {
  import type { ReactElement } from 'react';

  /** Catalogue screen owned by the catalog micro frontend. */
  const ProductList: () => ReactElement;
  export default ProductList;
}

declare module 'cart/CartPage' {
  import type { ReactElement } from 'react';

  /** Cart screen owned by the cart micro frontend. */
  const CartPage: () => ReactElement;
  export default CartPage;
}

declare module 'cart/MiniCart' {
  import type { ReactElement } from 'react';

  /** Header summary owned by the cart micro frontend. */
  const MiniCart: () => ReactElement;
  export default MiniCart;
}

declare module 'account/AccountPage' {
  import type { ReactElement } from 'react';

  /** Profile screen owned by the account micro frontend. */
  const AccountPage: () => ReactElement;
  export default AccountPage;
}
