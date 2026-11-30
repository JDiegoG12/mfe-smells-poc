/**
 * A product offered by the store.
 */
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

/** Static catalogue: the proof of concept has no backend. */
export const PRODUCTS: readonly Product[] = [
  {
    id: 'kbd-60',
    name: 'Teclado mecanico 60%',
    description: 'Compacto, con interruptores silenciosos.',
    priceInCents: 32900000,
  },
  {
    id: 'mouse-erg',
    name: 'Mouse ergonomico',
    description: 'Apoyo vertical para jornadas largas.',
    priceInCents: 18500000,
  },
  {
    id: 'mon-27',
    name: 'Monitor 27 pulgadas',
    description: 'Resolucion 1440p y altura regulable.',
    priceInCents: 125900000,
  },
  {
    id: 'hub-usbc',
    name: 'Hub USB-C',
    description: 'Siete puertos y entrega de energia.',
    priceInCents: 21900000,
  },
];
