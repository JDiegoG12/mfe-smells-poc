import path from 'node:path';

/**
 * Converts a path to the `/` separated form used in every report, so the
 * output does not depend on the operating system (contract, section 3.5).
 *
 * @param value - A path with native or `/` separators.
 * @returns The same path with `/` separators.
 */
export function toPosixPath(value: string): string {
  return value.split(path.sep).join('/').replaceAll('\\', '/');
}

/**
 * Returns a file path relative to the store root, with `/` separators.
 *
 * @param storeRoot - Absolute path of the analysed store.
 * @param filePath - Absolute path of a file inside the store.
 * @returns The relative, `/` separated path.
 */
export function relativeToStore(storeRoot: string, filePath: string): string {
  return toPosixPath(path.relative(storeRoot, filePath));
}
