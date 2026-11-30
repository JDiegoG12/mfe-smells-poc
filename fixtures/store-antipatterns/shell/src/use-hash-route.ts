import { useEffect, useState } from 'react';

import type { RouteName } from './routes';
import { routeFromHash } from './routes';

/**
 * Tracks the current screen using the location hash, so the proof of concept
 * needs no routing library.
 *
 * @returns The active route name.
 */
export function useHashRoute(): RouteName {
  const [route, setRoute] = useState<RouteName>(() => routeFromHash(window.location.hash));

  useEffect(() => {
    /**
     * Recomputes the route after a hash change.
     */
    function handleHashChange(): void {
      setRoute(routeFromHash(window.location.hash));
    }

    window.addEventListener('hashchange', handleHashChange);
    return (): void => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return route;
}
