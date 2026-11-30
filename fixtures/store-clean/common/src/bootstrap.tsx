import { StrictMode } from 'react';
import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

import { Button } from './components/button';
import { PriceTag } from './components/price-tag';
import './preview.css';

/**
 * Standalone preview of this micro frontend. The shell never renders this entry
 * point: it exists so that the micro frontend can also run on its own.
 *
 * @returns The rendered preview.
 */
function CommonPreview(): ReactElement {
  return (
    <main className="mfe-preview">
      <h1>common</h1>
      <p>Componentes visuales compartidos por los demas microfrontends.</p>
      <section className="mfe-panel">
        <Button>Agregar al carrito</Button> <Button variant="secondary">Seguir viendo</Button>
      </section>
      <section className="mfe-panel">
        <PriceTag amountInCents={1259000} />
      </section>
    </main>
  );
}

const container = document.getElementById('root');
if (container === null) {
  throw new Error('Root container not found');
}

createRoot(container).render(
  <StrictMode>
    <CommonPreview />
  </StrictMode>,
);
