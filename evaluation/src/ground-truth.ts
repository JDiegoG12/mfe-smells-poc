import { readFileSync } from 'node:fs';

import type { AntiPatternEntry } from './metrics.ts';

/** The content of a store's `ground-truth.json` (contract, section 2.8). */
export interface GroundTruth {
  /** Store name. */
  fixture: string;
  /** Expected anti-patterns. */
  antiPatterns: AntiPatternEntry[];
}

/**
 * Reads and validates a `ground-truth.json`. Validation is strict on
 * purpose: a malformed answer key would make every metric meaningless.
 *
 * @param filePath - Path of the file.
 * @returns The ground truth.
 * @throws {Error} when the file does not follow section 2.8 of the contract.
 */
export function readGroundTruth(filePath: string): GroundTruth {
  return parseGroundTruth(JSON.parse(readFileSync(filePath, 'utf8')) as unknown, filePath);
}

/**
 * Validates parsed ground truth data.
 *
 * @param data - Parsed JSON.
 * @param source - Where the data comes from, for error messages.
 * @returns The ground truth.
 * @throws {Error} when the data does not follow section 2.8 of the contract.
 */
export function parseGroundTruth(data: unknown, source: string): GroundTruth {
  if (
    !isRecord(data) ||
    typeof data['fixture'] !== 'string' ||
    !Array.isArray(data['antiPatterns'])
  ) {
    throw new Error(`${source}: expected { "fixture": string, "antiPatterns": [] }.`);
  }
  const antiPatterns = data['antiPatterns'].map((entry: unknown, index) =>
    parseEntry(entry, `${source}: antiPatterns[${String(index)}]`),
  );
  return { fixture: data['fixture'], antiPatterns };
}

/**
 * Validates one expected anti-pattern.
 *
 * @param entry - The parsed entry.
 * @param source - Where the entry is, for error messages.
 * @returns The entry.
 * @throws {Error} when it is malformed or its micro frontends are not sorted.
 */
function parseEntry(entry: unknown, source: string): AntiPatternEntry {
  if (
    !isRecord(entry) ||
    typeof entry['type'] !== 'string' ||
    !isStringArray(entry['microfrontends'])
  ) {
    throw new Error(`${source}: expected { "type": string, "microfrontends": string[] }.`);
  }
  const names = entry['microfrontends'];
  const sorted = [...names].sort();
  if (names.some((name, index) => name !== sorted[index])) {
    throw new Error(`${source}: "microfrontends" must be sorted alphabetically.`);
  }
  return { type: entry['type'], microfrontends: names };
}

/**
 * Narrows a value to an array of strings.
 *
 * @param value - Any value.
 * @returns Whether every element is a string.
 */
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((element) => typeof element === 'string');
}

/**
 * Narrows a value to a plain object.
 *
 * @param value - Any value.
 * @returns Whether it is a non array object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
