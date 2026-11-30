import type { ReactElement, ReactNode } from 'react';

import './button.css';

/**
 * Props accepted by the shared button.
 */
export interface ButtonProps {
  /** Content rendered inside the button. */
  children: ReactNode;
  /** Visual weight of the button. */
  variant?: 'primary' | 'secondary';
  /** Handler invoked on click. */
  onClick?: () => void;
}

/**
 * Button shared by every micro frontend, so that actions look the same across
 * screens that are built and deployed separately.
 *
 * @param props - Button props.
 * @returns The rendered button.
 */
export function Button({ children, variant = 'primary', onClick }: ButtonProps): ReactElement {
  return (
    <button type="button" className={`mfe-button mfe-button--${variant}`} onClick={onClick}>
      {children}
    </button>
  );
}

export default Button;
