import MiniCart from 'cart/MiniCart';
import { createRoot } from 'react-dom/client';
import scoped from '@scope/package/sub';
import local from './local';

export const used = [MiniCart, createRoot, scoped, local];
