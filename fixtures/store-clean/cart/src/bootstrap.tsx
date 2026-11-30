import { StrictMode } from 'react';
import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

import { CartPage } from './components/cart-page';
import { MiniCart } from './components/mini-cart';
import './preview.css';

/**
 * Standalone preview of this micro frontend. The shell never renders this entry
 * point: it exists so that the micro frontend can also run on its own.
 *
 * @returns The rendered preview.
 */
function CartPreview(): ReactElement {
  return (
    <main className="mfe-preview">
      <h1>cart</h1>
      <MiniCart />
      <CartPage />
    </main>
  );
}

const container = document.getElementById('root');
if (container === null) {
  throw new Error('Root container not found');
}

createRoot(container).render(
  <StrictMode>
    <CartPreview />
  </StrictMode>,
);
