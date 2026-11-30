import Button from 'common/Button';
import PriceTag from 'common/PriceTag';
import { Suspense, lazy } from 'react';
import type { ReactElement } from 'react';

import { USER_PROFILE } from '../data/user';
import './account-page.css';

// INTENTIONAL ANTI-PATTERN: hub-like-dependency (see ground-truth.json)
const MiniCart = lazy(async () => import('cart/MiniCart'));
// INTENTIONAL ANTI-PATTERN: hub-like-dependency (see ground-truth.json)
const ProductCard = lazy(async () => import('catalog/ProductCard'));

/** Product suggested on the account screen, declared locally as static data. */
const SUGGESTED_PRODUCT = {
  id: 'mon-27',
  name: 'Monitor 27 pulgadas',
  description: 'Resolucion 1440p y altura regulable.',
  priceInCents: 125900000,
};

/**
 * Account screen: the profile of the signed in shopper.
 *
 * @returns The rendered profile.
 */
export function AccountPage(): ReactElement {
  return (
    <section className="account-screen" data-testid="account-screen">
      <h2>Mi cuenta</h2>
      <div className="account-screen__field">
        <span className="account-screen__label">Nombre</span>
        <span>{USER_PROFILE.fullName}</span>
      </div>
      <div className="account-screen__field">
        <span className="account-screen__label">Correo</span>
        <span>{USER_PROFILE.email}</span>
      </div>
      <div className="account-screen__field">
        <span className="account-screen__label">Cliente desde</span>
        <span>{USER_PROFILE.memberSince}</span>
      </div>
      <div className="account-screen__field">
        <span className="account-screen__label">Saldo de puntos</span>
        <PriceTag amountInCents={USER_PROFILE.balanceInCents} />
      </div>
      <Button variant="secondary">Editar perfil</Button>
      <section className="account-screen__fragment">
        <h3>Tu carrito</h3>
        <Suspense fallback={<span>Cargando carrito...</span>}>
          <MiniCart />
        </Suspense>
        <h3>Recomendado para ti</h3>
        <Suspense fallback={<span>Cargando sugerencia...</span>}>
          <ProductCard product={SUGGESTED_PRODUCT} />
        </Suspense>
      </section>
    </section>
  );
}

export default AccountPage;
