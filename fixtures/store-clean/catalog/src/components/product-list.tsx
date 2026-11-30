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
    </section>
  );
}

export default ProductList;
