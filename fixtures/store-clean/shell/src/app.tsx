import { Suspense, lazy } from 'react';
import type { ReactElement } from 'react';

import { Header } from './components/header';
import { useHashRoute } from './use-hash-route';
import './app.css';

const ProductList = lazy(async () => import('catalog/ProductList'));
const CartPage = lazy(async () => import('cart/CartPage'));
const AccountPage = lazy(async () => import('account/AccountPage'));

/**
 * Renders the screen that matches the active route.
 *
 * @param route - Active route name.
 * @returns The screen element.
 */
function renderRoute(route: 'catalog' | 'cart' | 'account'): ReactElement {
  if (route === 'cart') {
    return <CartPage />;
  }
  if (route === 'account') {
    return <AccountPage />;
  }
  return <ProductList />;
}

/**
 * Host application: it owns the layout and mounts one remote screen per route.
 *
 * @returns The rendered store.
 */
export function App(): ReactElement {
  const route = useHashRoute();
  return (
    <>
      <Header activeRoute={route} />
      <main className="shell-main">
        <Suspense fallback={<p className="shell-fallback">Cargando pantalla...</p>}>
          {renderRoute(route)}
        </Suspense>
      </main>
    </>
  );
}

export default App;
