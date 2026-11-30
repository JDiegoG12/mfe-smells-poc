import MiniCart from 'cart/MiniCart';

// If the analyzer executed this file, the analysis would fail with this error.
(globalThis as Record<string, unknown>)['mfeSmellsSourceExecuted'] = true;
throw new Error('The analyzer executed shell/src/side-effect.ts');

export default MiniCart;
