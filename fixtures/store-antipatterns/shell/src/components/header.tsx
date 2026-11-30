import MiniCart from 'cart/MiniCart';
import type { ReactElement } from 'react';

import type { RouteName } from '../routes';
import { ROUTE_LABELS } from '../routes';
import './header.css';

/**
 * Props accepted by the header.
 */
export interface HeaderProps {
  /** Screen currently on display. */
  readonly activeRoute: RouteName;
}

/**
 * Store header: navigation plus the cart summary that the cart micro frontend
 * owns. Composing fragments from several remotes is the job of the host.
 *
 * @param props - Header props.
 * @returns The rendered header.
 */
export function Header({ activeRoute }: HeaderProps): ReactElement {
  return (
    <header className="shell-header">
      <h1 className="shell-header__brand">Tienda store-antipatterns</h1>
      <nav className="shell-header__nav">
        {(Object.keys(ROUTE_LABELS) as RouteName[]).map((route) => (
          <a
            key={route}
            className="shell-header__link"
            href={`#/${route}`}
            data-testid={`nav-${route}`}
            aria-current={route === activeRoute ? 'page' : undefined}
          >
            {ROUTE_LABELS[route]}
          </a>
        ))}
      </nav>
      <MiniCart />
    </header>
  );
}

export default Header;
