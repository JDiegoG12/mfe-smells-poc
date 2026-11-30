import path from 'node:path';

import { Project } from 'ts-morph';

import { AnalysisError } from './analysis-error.ts';
import { readFederationConfig, type FederationConfig } from './config-reader.ts';
import { discoverMicroFrontends, type DiscoveredMicroFrontend } from './discovery.ts';
import { scanRemoteImports } from './import-scanner.ts';
import type { MicroFrontend, StoreModel } from './model.ts';
import { readPackageInfo } from './package-reader.ts';
import { relativeToStore, toPosixPath } from './paths.ts';

/** A micro frontend whose configuration is read but whose code is not yet scanned. */
interface ConfiguredMicroFrontend {
  discovered: DiscoveredMicroFrontend;
  config: FederationConfig;
}

/**
 * Creates the ts-morph project used to parse a store. It never loads a
 * tsconfig nor resolves imports: each file is parsed on its own, which keeps
 * the analysis purely syntactic and independent of the store's dependencies.
 *
 * @returns A project that only parses the files added to it.
 */
function createParserProject(): Project {
  return new Project({
    skipAddingFilesFromTsConfig: true,
    skipFileDependencyResolution: true,
    skipLoadingLibFiles: true,
    compilerOptions: { allowJs: true, noEmit: true },
  });
}

/**
 * Extracts the model of a store (contract, section 3.2) without executing it.
 *
 * @param storePath - Path of the store, absolute or relative to `cwd`.
 * @param cwd - Directory relative paths are resolved from.
 * @returns The store model, with micro frontends sorted by name.
 * @throws {AnalysisError} when the store cannot be analysed.
 */
export function readStore(storePath: string, cwd: string): StoreModel {
  const storeRoot = path.resolve(cwd, storePath);
  const project = createParserProject();
  const configured = discoverMicroFrontends(storeRoot).map((discovered) => ({
    discovered,
    config: readFederationConfig(
      project,
      discovered.configPath,
      relativeToStore(storeRoot, discovered.configPath),
    ),
  }));
  assertUniqueNames(configured);

  const storeNames = configured.map((entry) => entry.config.name);
  const microFrontends = configured
    .map((entry) => toMicroFrontend({ project, storeRoot, entry, storeNames }))
    .sort((left, right) => left.name.localeCompare(right.name));

  return { analyzedPath: normaliseAnalyzedPath(storePath), microFrontends };
}

/** Inputs for completing one micro frontend's model. */
interface CompletionInput {
  project: Project;
  storeRoot: string;
  entry: ConfiguredMicroFrontend;
  storeNames: string[];
}

/**
 * Completes one micro frontend's model with its version and remote imports.
 *
 * @param input - The parser, the store and the configured micro frontend.
 * @returns The micro frontend's model.
 */
function toMicroFrontend(input: CompletionInput): MicroFrontend {
  const { project, storeRoot, entry, storeNames } = input;
  const { discovered, config } = entry;
  const packagePath = path.join(discovered.absolutePath, 'package.json');
  const packageFile = relativeToStore(storeRoot, packagePath);
  const packageInfo = readPackageInfo(packagePath, packageFile);

  // An import of another micro frontend of the store counts even when it is
  // not declared as a remote: that is what the undeclared remote warning reports.
  const otherNames = storeNames.filter((name) => name !== config.name);
  const remoteAliases = new Set([...config.remotes.map((remote) => remote.name), ...otherNames]);

  return {
    name: config.name,
    directory: discovered.directory,
    version: packageInfo.version,
    isHost: config.exposes.length === 0,
    exposes: config.exposes,
    remotes: config.remotes,
    shared: config.shared,
    remoteImports: scanRemoteImports(project, {
      storeRoot,
      sourceRoot: path.join(discovered.absolutePath, 'src'),
      remoteAliases,
    }),
    sources: {
      configFile: relativeToStore(storeRoot, discovered.configPath),
      packageFile,
      hasPackageJson: packageInfo.isPresent,
      versionLine: packageInfo.versionLine,
    },
  };
}

/**
 * Rejects stores where two micro frontends share a name, since every later
 * stage identifies micro frontends by name.
 *
 * @param configured - The configured micro frontends.
 * @throws {AnalysisError} when a name is repeated.
 */
function assertUniqueNames(configured: ConfiguredMicroFrontend[]): void {
  const seen = new Map<string, string>();
  for (const { config, discovered } of configured) {
    const previous = seen.get(config.name);
    if (previous !== undefined) {
      throw new AnalysisError(
        `Two micro frontends are named "${config.name}": ${previous} and ${discovered.directory}.`,
      );
    }
    seen.set(config.name, discovered.directory);
  }
}

/**
 * Normalises the store path for the report: `/` separators, no trailing `/`.
 *
 * @param storePath - The path as given.
 * @returns The normalised path.
 */
function normaliseAnalyzedPath(storePath: string): string {
  const normalised = toPosixPath(path.normalize(storePath)).replace(/\/+$/, '');
  return normalised === '' ? '.' : normalised;
}
