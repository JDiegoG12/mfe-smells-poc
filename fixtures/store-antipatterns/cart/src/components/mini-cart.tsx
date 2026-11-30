import PriceTag from 'common/PriceTag';
import type { ReactElement } from 'react';

import { totalInCents, unitCount, useCartLines } from '../cart-state';
import './mini-cart.css';

/**
 * Header summary of the cart. It reacts to the catalogue event, so it stays in
 * sync without the catalogue knowing that this component exists.
 *
 * @returns The rendered summary.
 */
export function MiniCart(): ReactElement {
  const lines = useCartLines();
  return (
    <span className="cart-mini" data-testid="mini-cart">
      <span>Carrito</span>
      <span className="cart-mini__count" data-testid="mini-cart-count">
        {unitCount(lines)}
      </span>
      <PriceTag amountInCents={totalInCents(lines)} />
    </span>
  );
}

export default MiniCart;
