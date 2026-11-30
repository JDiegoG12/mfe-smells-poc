import { lazy } from 'react';

export const ProductList = lazy(async () => import('catalog/ProductList'));
export const Template = lazy(async () => import(`cart/CartPage`));
