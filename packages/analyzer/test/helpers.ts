import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { analyzeStore, type AnalysisResult } from '../src/analyze.ts';
import type { AnalysisParameters } from '../src/model.ts';

/** Directory that holds the mini projects the tests analyse. */
export const PROJECTS_DIRECTORY = path.join(import.meta.dirname, 'projects');

/**
 * Returns the absolute path of a mini project.
 *
 * @param name - The project's directory name.
 * @returns Its absolute path.
 */
export function projectPath(name: string): string {
  return path.join(PROJECTS_DIRECTORY, name);
}

/**
 * Analyses a mini project.
 *
 * @param name - The project's directory name.
 * @param parameters - Parameters to override.
 * @returns The analysis result.
 */
export function analyzeProject(
  name: string,
  parameters: Partial<AnalysisParameters> = {},
): AnalysisResult {
  return analyzeStore({ storePath: name, cwd: PROJECTS_DIRECTORY, parameters });
}

/**
 * Creates an empty temporary directory.
 *
 * @returns Its absolute path.
 */
export function makeTemporaryDirectory(): string {
  return mkdtempSync(path.join(tmpdir(), 'mfe-smells-test-'));
}
