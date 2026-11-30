import Button from 'common/Button';
import PriceTag from 'common/PriceTag';
import type { ReactElement } from 'react';

import type { Product } from '../data/products';
import { dispatchProductAdded } from '../product-added-event';
import './product-card.css';

/**
 * Props accepted by the product card.
 */
export interface ProductCardProps {
  /** Product to render. */
  readonly product: Product;
}

/**
 * Single product tile. Adding to the cart only broadcasts a browser event, so
 * the catalogue never depends on the cart.
 *
 * @param props - Product card props.
 * @returns The rendered card.
 */
export function ProductCard({ product }: ProductCardProps): ReactElement {
  return (
    <article className="catalog-card" data-testid="product-card">
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <PriceTag amountInCents={product.priceInCents} />
      <Button
        onClick={() => {
          dispatchProductAdded({
            id: product.id,
            name: product.name,
            priceInCents: product.priceInCents,
          });
        }}
      >
        Agregar al carrito
      </Button>
    </article>
  );
}

export default ProductCard;
