/**
 * Profile of the signed in shopper.
 */
export interface UserProfile {
  /** Full name. */
  readonly fullName: string;
  /** Contact address. */
  readonly email: string;
  /** Date the account was created, as an ISO day. */
  readonly memberSince: string;
  /** Loyalty balance in cents. */
  readonly balanceInCents: number;
}

/** Static profile: the proof of concept has no backend. */
export const USER_PROFILE: UserProfile = {
  fullName: 'Juan Diego Gomez',
  email: 'juan.diego@example.com',
  memberSince: '2024-03-12',
  balanceInCents: 4500000,
};
