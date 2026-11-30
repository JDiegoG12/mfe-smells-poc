/**
 * The screens the shell can compose. The shell is the only place that knows
 * how the store is laid out, which is what keeps the remotes independent.
 */
export type RouteName = 'catalog' | 'cart' | 'account';

/**
 * Labels shown in the header navigation.
 */
export const ROUTE_LABELS: Readonly<Record<RouteName, string>> = {
  catalog: 'Catalogo',
  cart: 'Carrito',
  account: 'Mi cuenta',
};

/**
 * Reads a route name out of a location hash, falling back to the catalogue.
 *
 * @param hash - Location hash, with or without the leading marker.
 * @returns The matching route name.
 */
export function routeFromHash(hash: string): RouteName {
  const candidate = hash.replace(/^#\/?/, '');
  if (candidate === 'cart' || candidate === 'account') {
    return candidate;
  }
  return 'catalog';
}
