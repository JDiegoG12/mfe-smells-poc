import { StrictMode } from 'react';
import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

import { AccountPage } from './components/account-page';
import './preview.css';

/**
 * Standalone preview of this micro frontend. The shell never renders this entry
 * point: it exists so that the micro frontend can also run on its own.
 *
 * @returns The rendered preview.
 */
function AccountPreview(): ReactElement {
  return (
    <main className="mfe-preview">
      <h1>account</h1>
      <AccountPage />
    </main>
  );
}

const container = document.getElementById('root');
if (container === null) {
  throw new Error('Root container not found');
}

createRoot(container).render(
  <StrictMode>
    <AccountPreview />
  </StrictMode>,
);
