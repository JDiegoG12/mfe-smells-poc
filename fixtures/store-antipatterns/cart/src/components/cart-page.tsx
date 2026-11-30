// INTENTIONAL ANTI-PATTERN: cyclic-dependency (see ground-truth.json)
import ProductCard from 'catalog/ProductCard';
import Button from 'common/Button';
import PriceTag from 'common/PriceTag';
import type { ReactElement } from 'react';

import { totalInCents, useCartLines } from '../cart-state';
import './cart-page.css';

/** Product suggested on the cart screen, declared locally as static data. */
const SUGGESTED_PRODUCT = {
  id: 'hub-usbc',
  name: 'Hub USB-C',
  description: 'Siete puertos y entrega de energia.',
  priceInCents: 21900000,
};

/**
 * Cart screen: the lines added from the catalogue and the total.
 *
 * @returns The rendered cart.
 */
export function CartPage(): ReactElement {
  const lines = useCartLines();
  return (
    <section className="cart-screen" data-testid="cart-screen">
      <h2>Carrito</h2>
      {lines.length === 0 ? (
        <p className="cart-screen__empty">
          El carrito esta vacio. Agrega productos desde el catalogo.
        </p>
      ) : (
        <div>
          {lines.map((line) => (
            <div className="cart-screen__line" key={line.id}>
              <span>
                {line.name} x {line.quantity}
              </span>
              <PriceTag amountInCents={line.priceInCents * line.quantity} />
            </div>
          ))}
        </div>
      )}
      <p>
        Total: <PriceTag amountInCents={totalInCents(lines)} />
      </p>
      <Button variant="secondary">Seguir comprando</Button>
      <section className="cart-screen__suggestion">
        <h3>Tambien te puede interesar</h3>
        <ProductCard product={SUGGESTED_PRODUCT} />
      </section>
    </section>
  );
}

export default CartPage;
