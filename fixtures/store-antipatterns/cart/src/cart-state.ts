import { useEffect, useState } from 'react';

/**
 * A line of the shopping cart.
 */
export interface CartLine {
  /** Identifier of the product. */
  readonly id: string;
  /** Name of the product. */
  readonly name: string;
  /** Unit price in cents. */
  readonly priceInCents: number;
  /** Units of this product in the cart. */
  readonly quantity: number;
}

/**
 * Payload carried by the browser event that announces a new cart item.
 */
interface ProductAddedDetail {
  /** Identifier of the product. */
  readonly id: string;
  /** Name of the product. */
  readonly name: string;
  /** Price in cents. */
  readonly priceInCents: number;
}

/**
 * Name of the browser event that carries a new cart item. cart and catalog each
 * declare this name on their own: importing it from one another would couple
 * the two micro frontends, which is precisely what this channel avoids.
 */
const PRODUCT_ADDED_EVENT = 'store:product-added';

/**
 * Adds one unit of a product to the given lines, without mutating them.
 *
 * @param lines - Current cart lines.
 * @param detail - Product that was added.
 * @returns The resulting cart lines.
 */
function addUnit(lines: readonly CartLine[], detail: ProductAddedDetail): CartLine[] {
  const existing = lines.find((line) => line.id === detail.id);
  if (existing === undefined) {
    return [...lines, { ...detail, quantity: 1 }];
  }
  return lines.map((line) =>
    line.id === detail.id ? { ...line, quantity: line.quantity + 1 } : line,
  );
}

/**
 * Subscribes to the catalogue event and keeps the cart lines up to date.
 *
 * @returns The current cart lines.
 */
export function useCartLines(): readonly CartLine[] {
  const [lines, setLines] = useState<readonly CartLine[]>([]);

  useEffect(() => {
    /**
     * Handles one product added event.
     *
     * @param event - The browser event.
     */
    function handleProductAdded(event: Event): void {
      const { detail } = event as CustomEvent<ProductAddedDetail>;
      setLines((current) => addUnit(current, detail));
    }

    window.addEventListener(PRODUCT_ADDED_EVENT, handleProductAdded);
    return (): void => {
      window.removeEventListener(PRODUCT_ADDED_EVENT, handleProductAdded);
    };
  }, []);

  return lines;
}

/**
 * Adds up the cart lines.
 *
 * @param lines - Cart lines.
 * @returns The total in cents.
 */
export function totalInCents(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.priceInCents * line.quantity, 0);
}

/**
 * Counts the units in the cart.
 *
 * @param lines - Cart lines.
 * @returns The number of units.
 */
export function unitCount(lines: readonly CartLine[]): number {
  return lines.reduce((units, line) => units + line.quantity, 0);
}
