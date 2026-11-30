import Button from 'common/Button';
import PriceTag from 'common/PriceTag';
import type { ReactElement } from 'react';

import { USER_PROFILE } from '../data/user';
import './account-page.css';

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
    </section>
  );
}

export default AccountPage;
