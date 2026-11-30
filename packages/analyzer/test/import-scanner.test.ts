import { Project } from 'ts-morph';
import { describe, expect, it } from 'vitest';

import { parseRemoteSpecifier, scanRemoteImports } from '../src/import-scanner.ts';
import { analyzeProject, projectPath } from './helpers.ts';

describe('scanRemoteImports', () => {
  const imports = scanRemoteImports(new Project({ skipAddingFilesFromTsConfig: true }), {
    storeRoot: projectPath('import-forms'),
    sourceRoot: `${projectPath('import-forms')}/shell/src`,
    remoteAliases: new Set(['cart', 'catalog']),
  });

  it('recognises static imports and dynamic imports inside React.lazy', () => {
    expect(imports).toEqual(
      [
        {
          remote: 'cart',
          module: 'CartPage',
          file: 'shell/src/lazy.tsx',
          line: 4,
          kind: 'dynamic',
        },
        {
          remote: 'catalog',
          module: 'ProductList',
          file: 'shell/src/lazy.tsx',
          line: 3,
          kind: 'dynamic',
        },
        {
          remote: 'catalog',
          module: 'ProductCard',
          file: 'shell/src/nested/deep.js',
          line: 1,
          kind: 'dynamic',
        },
        {
          remote: 'cart',
          module: 'MiniCart',
          file: 'shell/src/side-effect.ts',
          line: 1,
          kind: 'static',
        },
        {
          remote: 'cart',
          module: 'MiniCart',
          file: 'shell/src/static.ts',
          line: 1,
          kind: 'static',
        },
      ].sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line),
    );
  });

  it('skips type-only imports, declaration files, packages and computed specifiers', () => {
    const files = new Set(imports.map((remoteImport) => remoteImport.file));
    expect(files.has('shell/src/types-only.ts')).toBe(false);
    expect(files.has('shell/src/remotes.d.ts')).toBe(false);
    expect(files.has('shell/src/computed.ts')).toBe(false);
    expect(imports.some((remoteImport) => remoteImport.remote === 'react-dom')).toBe(false);
  });

  it('never executes the files it reads', () => {
    const result = analyzeProject('import-forms');
    const flags = globalThis as Record<string, unknown>;
    expect(flags['mfeSmellsConfigExecuted']).toBeUndefined();
    expect(flags['mfeSmellsSourceExecuted']).toBeUndefined();
    // The file was still read: its import is part of the model.
    const shell = result.store.microFrontends.find(
      (microFrontend) => microFrontend.name === 'shell',
    );
    expect(shell?.remoteImports.map((remoteImport) => remoteImport.file)).toContain(
      'shell/src/side-effect.ts',
    );
  });

  it('returns nothing for a micro frontend without src', () => {
    expect(
      scanRemoteImports(new Project(), {
        storeRoot: projectPath('import-forms'),
        sourceRoot: `${projectPath('import-forms')}/missing/src`,
        remoteAliases: new Set(['cart']),
      }),
    ).toEqual([]);
  });

  it('does not warn about an analysed store whose configuration has extra fields', () => {
    expect(analyzeProject('import-forms').warnings).toEqual([]);
  });
});

describe('parseRemoteSpecifier', () => {
  const aliases = new Set(['cart']);

  it('splits a remote specifier', () => {
    expect(parseRemoteSpecifier('cart/MiniCart', aliases)).toEqual({
      remote: 'cart',
      module: 'MiniCart',
    });
    expect(parseRemoteSpecifier('cart/components/Item', aliases)).toEqual({
      remote: 'cart',
      module: 'components/Item',
    });
  });

  it.each(['react', 'react-dom/client', '@scope/pkg/x', './cart/x', '/cart/x', 'cart/'])(
    'ignores %s',
    (specifier) => {
      expect(parseRemoteSpecifier(specifier, aliases)).toBeUndefined();
    },
  );
});
