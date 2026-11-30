/**
 * Payload broadcast when a shopper adds a product to the cart.
 */
export interface ProductAddedDetail {
  /** Identifier of the product. */
  readonly id: string;
  /** Name of the product. */
  readonly name: string;
  /** Price in cents. */
  readonly priceInCents: number;
}

/**
 * Name of the browser event that carries a new cart item. catalog and cart each
 * declare this name on their own: importing it from one another would couple
 * the two micro frontends, which is precisely what this channel avoids.
 */
export const PRODUCT_ADDED_EVENT = 'store:product-added';

/**
 * Announces that a product was added to the cart, without knowing who listens.
 *
 * @param detail - Product that was added.
 */
export function dispatchProductAdded(detail: ProductAddedDetail): void {
  window.dispatchEvent(new CustomEvent<ProductAddedDetail>(PRODUCT_ADDED_EVENT, { detail }));
}
