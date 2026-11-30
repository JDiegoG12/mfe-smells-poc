/**
 * Types for the modules this micro frontend consumes over Module Federation.
 * They are hand written because the remotes are built and served separately.
 */
declare module 'common/Button' {
  import type { ReactElement, ReactNode } from 'react';

  /** Props accepted by the shared button. */
  export interface ButtonProps {
    /** Content rendered inside the button. */
    children: ReactNode;
    /** Visual weight of the button. */
    variant?: 'primary' | 'secondary';
    /** Handler invoked on click. */
    onClick?: () => void;
  }

  /** Button shared by every micro frontend. */
  const Button: (props: ButtonProps) => ReactElement;
  export default Button;
}

declare module 'common/PriceTag' {
  import type { ReactElement } from 'react';

  /** Props accepted by the shared price tag. */
  export interface PriceTagProps {
    /** Amount to render, in cents. */
    amountInCents: number;
    /** ISO 4217 currency code. */
    currency?: 'COP' | 'USD';
  }

  /** Price tag shared by every micro frontend. */
  const PriceTag: (props: PriceTagProps) => ReactElement;
  export default PriceTag;
}

declare module 'catalog/ProductCard' {
  import type { ReactElement } from 'react';

  /** A product offered by the store. */
  export interface Product {
    /** Stable identifier. */
    readonly id: string;
    /** Name shown to the shopper. */
    readonly name: string;
    /** One line description. */
    readonly description: string;
    /** Price in cents. */
    readonly priceInCents: number;
  }

  /** Props accepted by the product card. */
  export interface ProductCardProps {
    /** Product to render. */
    readonly product: Product;
  }

  /** Single product tile owned by the catalogue. */
  const ProductCard: (props: ProductCardProps) => ReactElement;
  export default ProductCard;
}

declare module 'cart/MiniCart' {
  import type { ReactElement } from 'react';

  /** Header summary of the shopping cart. */
  const MiniCart: () => ReactElement;
  export default MiniCart;
}
