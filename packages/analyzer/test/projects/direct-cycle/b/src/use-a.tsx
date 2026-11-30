import { lazy } from 'react';

export const LazyA = lazy(async () => import('a/A'));
