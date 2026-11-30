// INTENTIONAL ANTI-PATTERN: cyclic-dependency (see ground-truth.json)
import MiniCart from 'cart/MiniCart';
import type { ReactElement } from 'react';

import { PRODUCTS } from '../data/products';
import { ProductCard } from './product-card';
import './product-list.css';

/**
 * Catalogue screen: the list of products on sale.
 *
 * @returns The rendered catalogue.
 */
export function ProductList(): ReactElement {
  return (
    <section className="catalog-screen" data-testid="catalog-screen">
      <h2>Catalogo</h2>
      <div className="catalog-screen__grid">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <aside className="catalog-screen__aside">
        <MiniCart />
      </aside>
    </section>
  );
}

export default ProductList;
