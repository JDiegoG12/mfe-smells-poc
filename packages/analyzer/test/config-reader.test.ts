import { Project } from 'ts-morph';
import { describe, expect, it } from 'vitest';

import { AnalysisError } from '../src/analysis-error.ts';
import { readFederationConfig } from '../src/config-reader.ts';

const FILE = 'shell/module-federation.config.ts';

/**
 * Reads a configuration from an in-memory file.
 *
 * @param body - The configuration file's text.
 * @returns The configuration the reader extracts.
 */
function read(body: string): ReturnType<typeof readFederationConfig> {
  const project = new Project({ useInMemoryFileSystem: true });
  project.createSourceFile('/store/shell/module-federation.config.ts', body);
  return readFederationConfig(project, '/store/shell/module-federation.config.ts', FILE);
}

/**
 * Wraps configuration fields in the factory call the contract requires.
 *
 * @param fields - The object literal's content.
 * @returns A configuration file's text.
 */
function factory(fields: string): string {
  return `import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';\nexport default createModuleFederationConfig({\n${fields}\n});\n`;
}

describe('readFederationConfig', () => {
  it('reads name, exposes, remotes and shared from a literal configuration', () => {
    const config = read(
      factory(`
  name: 'catalog',
  exposes: { './ProductList': './src/product-list.tsx', './ProductCard': './src/product-card.tsx' },
  remotes: {
    common: 'common@http://localhost:3004/common/1.0.0/mf-manifest.json',
    'cart': \`cart@http://localhost:3002/cart/1.0.0/mf-manifest.json\`,
  },
  shared: {
    react: { singleton: true, requiredVersion: '19.3.1', eager: false },
    'react-dom': { singleton: false, requiredVersion: false },
    lodash: '4.17.21',
    zod: {},
  },`),
    );
    expect(config.name).toBe('catalog');
    expect(config.exposes).toEqual([
      { name: 'ProductCard', path: './src/product-card.tsx' },
      { name: 'ProductList', path: './src/product-list.tsx' },
    ]);
    expect(config.remotes).toEqual([
      { name: 'cart', url: 'cart@http://localhost:3002/cart/1.0.0/mf-manifest.json', line: 8 },
      {
        name: 'common',
        url: 'common@http://localhost:3004/common/1.0.0/mf-manifest.json',
        line: 7,
      },
    ]);
    expect(config.shared).toEqual([
      { name: 'lodash', requiredVersion: '4.17.21', singleton: false },
      { name: 'react', requiredVersion: '19.3.1', singleton: true },
      { name: 'react-dom', requiredVersion: null, singleton: false },
      { name: 'zod', requiredVersion: null, singleton: false },
    ]);
  });

  it('ignores, without error, the fields the model does not need', () => {
    const config = read(
      factory(`
  name: 'shell',
  dts: false,
  shareStrategy: 'loaded-first',
  manifest: { fileName: buildName() },
  runtimePlugins: [require.resolve('./plugin')],
  dev: process.env.DEV === 'true',`),
    );
    expect(config).toEqual({ name: 'shell', exposes: [], remotes: [], shared: [] });
  });

  it('accepts a bare object, parentheses, as const and satisfies', () => {
    expect(read(`export default ({ name: 'a' } as const);`).name).toBe('a');
    expect(read(`export default { name: ('b' satisfies string) };`).name).toBe('b');
  });

  it('reads the array form of shared', () => {
    expect(read(factory(`name: 'a', shared: ['react', 'react-dom']`)).shared).toEqual([
      { name: 'react', requiredVersion: null, singleton: false },
      { name: 'react-dom', requiredVersion: null, singleton: false },
    ]);
  });

  it.each([
    [
      'a variable',
      `name: 'shell', remotes: { cart: CART_URL }`,
      '"remotes.cart" must be a string literal',
    ],
    ['process.env', `name: process.env.NAME`, '"name" must be a string literal'],
    [
      'a template with a substitution',
      'name: `shell-${suffix}`',
      '"name" must be a string literal',
    ],
    [
      'a function call',
      `name: 'shell', exposes: buildExposes()`,
      '"exposes" must be an object literal',
    ],
    ['a spread at the top', `...base, name: 'shell'`, 'declared without spreads or computed keys'],
    [
      'a computed key at the top',
      `[key]: 'x', name: 'shell'`,
      'declared without spreads or computed keys',
    ],
    ['a shorthand needed field', `name`, '"name" must be a literal value'],
    [
      'a spread inside remotes',
      `name: 'shell', remotes: { ...others }`,
      'an object with literal keys',
    ],
    [
      'a non boolean singleton',
      `name: 'a', shared: { react: { singleton: isSingleton } }`,
      'a boolean literal',
    ],
  ])('rejects %s with a clear error', (_label, fields, expected) => {
    expect(() => read(factory(fields))).toThrow(AnalysisError);
    expect(() => read(factory(fields))).toThrow(expected);
    expect(() => read(factory(fields))).toThrow(
      `Non-literal Module Federation configuration in ${FILE}:`,
    );
  });

  it('rejects a configuration without default export, without name or built elsewhere', () => {
    expect(() => read(`export const config = { name: 'a' };`)).toThrow('has no default export');
    expect(() => read(factory(`exposes: {}`))).toThrow('has no "name"');
    expect(() => read(`const config = { name: 'a' };\nexport default config;`)).toThrow(
      'an object literal',
    );
    expect(() => read(`export default makeConfig({ name: 'a' });`)).toThrow(
      'createModuleFederationConfig({...})',
    );
    expect(() => read(`export default createModuleFederationConfig();`)).toThrow(
      'createModuleFederationConfig({...})',
    );
  });
});
