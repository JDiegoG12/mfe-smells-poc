import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { AnalysisError } from './analysis-error.ts';

/** File whose presence marks a directory as a micro frontend (section 3.1). */
export const CONFIG_FILE_NAME = 'module-federation.config.ts';

/** A micro frontend directory found in the store. */
export interface DiscoveredMicroFrontend {
  /** Directory name, relative to the store. */
  directory: string;
  /** Absolute path of the directory. */
  absolutePath: string;
  /** Absolute path of its Module Federation configuration. */
  configPath: string;
}

/**
 * Finds the micro frontends of a store: its direct subdirectories that contain
 * a `module-federation.config.ts`. Nested directories are not searched, so a
 * `node_modules` folder can never be mistaken for a micro frontend.
 *
 * @param storeRoot - Absolute path of the store.
 * @returns The micro frontends, sorted by directory name.
 * @throws {AnalysisError} when the path is not a directory or holds no micro frontend.
 */
export function discoverMicroFrontends(storeRoot: string): DiscoveredMicroFrontend[] {
  if (!existsSync(storeRoot) || !statSync(storeRoot).isDirectory()) {
    throw new AnalysisError(`The store path "${storeRoot}" is not a directory.`);
  }

  const found = readdirSync(storeRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const absolutePath = path.join(storeRoot, entry.name);
      return {
        directory: entry.name,
        absolutePath,
        configPath: path.join(absolutePath, CONFIG_FILE_NAME),
      };
    })
    .filter((candidate) => existsSync(candidate.configPath))
    .sort((left, right) => left.directory.localeCompare(right.directory));

  if (found.length === 0) {
    throw new AnalysisError(
      `No micro frontend found in "${storeRoot}": no direct subdirectory contains ${CONFIG_FILE_NAME}.`,
    );
  }
  return found;
}
