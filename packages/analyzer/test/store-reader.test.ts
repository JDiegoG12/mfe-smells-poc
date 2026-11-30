import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { AnalysisError } from '../src/analysis-error.ts';
import { discoverMicroFrontends } from '../src/discovery.ts';
import { readPackageInfo } from '../src/package-reader.ts';
import { readStore } from '../src/store-reader.ts';
import {
  analyzeProject,
  makeTemporaryDirectory,
  projectPath,
  PROJECTS_DIRECTORY,
} from './helpers.ts';

/**
 * Writes a minimal micro frontend into a store directory.
 *
 * @param storeRoot - The store directory.
 * @param directory - The micro frontend's directory name.
 * @param name - The name in its configuration.
 */
function writeMicroFrontend(storeRoot: string, directory: string, name: string): void {
  mkdirSync(path.join(storeRoot, directory), { recursive: true });
  writeFileSync(
    path.join(storeRoot, directory, 'module-federation.config.ts'),
    `export default { name: '${name}' };\n`,
  );
}

describe('discoverMicroFrontends', () => {
  it('finds the direct subdirectories that hold a configuration, sorted', () => {
    expect(discoverMicroFrontends(projectPath('acyclic')).map((found) => found.directory)).toEqual([
      'a',
      'b',
      'shell',
    ]);
  });

  it('fails clearly for a missing path or a directory without micro frontends', () => {
    expect(() => discoverMicroFrontends(projectPath('does-not-exist'))).toThrow(
      'is not a directory',
    );
    expect(() => discoverMicroFrontends(makeTemporaryDirectory())).toThrow(
      'No micro frontend found',
    );
  });
});

describe('readStore', () => {
  it('builds the model of section 3.2 for every micro frontend', () => {
    const store = readStore('acyclic', PROJECTS_DIRECTORY);
    expect(store.analyzedPath).toBe('acyclic');
    const shell = store.microFrontends.find((microFrontend) => microFrontend.name === 'shell');
    expect(shell).toMatchObject({ name: 'shell', version: '1.0.0', isHost: true, exposes: [] });
    expect(
      shell?.remoteImports.map((remoteImport) => `${remoteImport.remote}/${remoteImport.module}`),
    ).toEqual(['a/A', 'b/B']);
    expect(store.microFrontends.find((microFrontend) => microFrontend.name === 'a')?.isHost).toBe(
      false,
    );
  });

  it('uses / separators and no trailing separator in analyzedPath', () => {
    expect(readStore(`.${path.sep}acyclic${path.sep}`, PROJECTS_DIRECTORY).analyzedPath).toBe(
      'acyclic',
    );
    expect(readStore(projectPath('acyclic'), '/').analyzedPath).not.toContain('\\');
  });

  it('rejects two micro frontends with the same name', () => {
    const storeRoot = makeTemporaryDirectory();
    writeMicroFrontend(storeRoot, 'first', 'twin');
    writeMicroFrontend(storeRoot, 'second', 'twin');
    expect(() => readStore(storeRoot, '/')).toThrow(AnalysisError);
    expect(() => readStore(storeRoot, '/')).toThrow('Two micro frontends are named "twin"');
  });

  it('stops with a clear error on a non-literal configuration', () => {
    expect(() => analyzeProject('non-literal')).toThrow(
      'shell/module-federation.config.ts:8: "remotes.cart" must be a string literal, found Identifier `CART_URL`',
    );
  });
});

describe('readPackageInfo', () => {
  it('reports invalid JSON as an analysis error', () => {
    const directory = makeTemporaryDirectory();
    writeFileSync(path.join(directory, 'package.json'), '{ "version": ');
    expect(() => readPackageInfo(path.join(directory, 'package.json'), 'x/package.json')).toThrow(
      'x/package.json is not valid JSON',
    );
  });

  it('keeps a non string version as its JSON text', () => {
    const directory = makeTemporaryDirectory();
    writeFileSync(path.join(directory, 'package.json'), '{\n  "version": 1\n}\n');
    expect(readPackageInfo(path.join(directory, 'package.json'), 'x/package.json')).toEqual({
      isPresent: true,
      version: '1',
      versionLine: 2,
    });
  });

  it('treats a JSON value that is not an object as having no version', () => {
    const directory = makeTemporaryDirectory();
    writeFileSync(path.join(directory, 'package.json'), '[]');
    expect(
      readPackageInfo(path.join(directory, 'package.json'), 'x/package.json').version,
    ).toBeNull();
  });
});
