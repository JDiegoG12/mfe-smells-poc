import { existsSync, readFileSync } from 'node:fs';

import { AnalysisError } from './analysis-error.ts';

/** What the analysis needs from a micro frontend's `package.json`. */
export interface PackageInfo {
  /** Whether the file exists. */
  isPresent: boolean;
  /** The `version` field, or `null` when it is missing. */
  version: string | null;
  /** Line of the `version` field, or 1 when there is none. */
  versionLine: number;
}

/**
 * Reads the `version` of a micro frontend's `package.json`. JSON is data, so
 * parsing it does not execute anything. A non string version is kept as its
 * JSON text, so that the versioning rule reports it as not semver.
 *
 * @param packagePath - Absolute path of the `package.json`.
 * @param file - The same path relative to the store, for error messages.
 * @returns The version and where it is declared.
 * @throws {AnalysisError} when the file is not valid JSON.
 */
export function readPackageInfo(packagePath: string, file: string): PackageInfo {
  if (!existsSync(packagePath)) {
    return { isPresent: false, version: null, versionLine: 1 };
  }
  const text = readFileSync(packagePath, 'utf8');
  const parsed = parseJson(text, file);
  const raw = isRecord(parsed) ? parsed['version'] : undefined;
  if (raw === undefined) {
    return { isPresent: true, version: null, versionLine: 1 };
  }
  const lineIndex = text.split(/\r?\n/).findIndex((line) => line.includes('"version"'));
  return {
    isPresent: true,
    version: typeof raw === 'string' ? raw : JSON.stringify(raw),
    versionLine: lineIndex === -1 ? 1 : lineIndex + 1,
  };
}

/**
 * Parses JSON, turning a syntax error into an analysis error.
 *
 * @param text - The JSON text.
 * @param file - File name, for the error message.
 * @returns The parsed value.
 * @throws {AnalysisError} when the text is not valid JSON.
 */
function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new AnalysisError(`${file} is not valid JSON: ${reason}`);
  }
}

/**
 * Narrows a value to a plain object.
 *
 * @param value - Any value.
 * @returns Whether the value is a non array object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
