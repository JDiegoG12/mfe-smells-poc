import type { ReactElement } from 'react';

import './price-tag.css';

/**
 * Props accepted by the shared price tag.
 */
export interface PriceTagProps {
  /** Amount to render, in cents, to avoid floating point drift. */
  amountInCents: number;
  /** ISO 4217 currency code. */
  currency?: 'COP' | 'USD';
}

/**
 * Formats an amount given in cents as a readable price.
 *
 * @param amountInCents - Amount in cents.
 * @param currency - ISO 4217 currency code.
 * @returns The formatted price.
 */
function formatAmount(amountInCents: number, currency: 'COP' | 'USD'): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amountInCents / 100);
}

/**
 * Price tag shared by every micro frontend, so that money is formatted once.
 *
 * @param props - Price tag props.
 * @returns The rendered price.
 */
export function PriceTag({ amountInCents, currency = 'COP' }: PriceTagProps): ReactElement {
  return <span className="mfe-price">{formatAmount(amountInCents, currency)}</span>;
}

export default PriceTag;
