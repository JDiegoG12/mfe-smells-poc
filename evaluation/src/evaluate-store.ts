import path from 'node:path';
import { performance } from 'node:perf_hooks';

import { analyzeStore, type AnalysisResult } from '@mfe-smells/analyzer';

import { readGroundTruth } from './ground-truth.ts';
import {
  countMatch,
  matchFindings,
  precisionOf,
  recallOf,
  summarizeTimings,
  type AntiPatternEntry,
  type MatchCounts,
  type MatchResult,
  type Ratio,
  type TimingSummary,
} from './metrics.ts';

/** The evaluation of one store. */
export interface StoreEvaluation {
  /** Store name, such as `store-clean`. */
  store: string;
  /** Store path relative to the repository, with `/` separators. */
  storePath: string;
  /** Expected anti-patterns, from `ground-truth.json`. */
  expected: AntiPatternEntry[];
  /** Anti-patterns the analyzer found. */
  found: AntiPatternEntry[];
  /** How findings and expectations matched. */
  match: MatchResult;
  /** VP, FP and FN. */
  counts: MatchCounts;
  /** VP / (VP + FP), or `N/A`. */
  precision: Ratio;
  /** VP / (VP + FN), or `N/A`. */
  recall: Ratio;
  /** Analysis time over every run. */
  timing: TimingSummary;
  /** Whether every run produced the same findings. */
  isDeterministic: boolean;
  /** Number of configuration warnings the analyzer reported. */
  warningCount: number;
}

/** Inputs of one store evaluation. */
export interface StoreEvaluationInput {
  /** Absolute path of the repository root. */
  repoRoot: string;
  /** Store directory name inside `fixtures/`. */
  store: string;
  /** How many times to analyse the store. */
  runs: number;
}

/** A store evaluation together with the analysis it was computed from. */
export interface StoreEvaluationOutcome {
  /** The evaluation. */
  evaluation: StoreEvaluation;
  /** The last analysis, whose reports are copied to `docs/results/`. */
  lastResult: AnalysisResult;
}

/**
 * Analyses a store several times through the analyzer library, measures each
 * run and compares the findings with the store's `ground-truth.json`.
 *
 * @param input - Repository root, store and number of runs.
 * @returns The evaluation and the last analysis.
 * @throws {RangeError} when `runs` is less than 1.
 */
export function evaluateStore(input: StoreEvaluationInput): StoreEvaluationOutcome {
  if (input.runs < 1) {
    throw new RangeError('The store must be analysed at least once.');
  }
  const storePath = `fixtures/${input.store}`;
  const results: AnalysisResult[] = [];
  const samplesMs: number[] = [];
  for (let run = 0; run < input.runs; run += 1) {
    const startedAt = performance.now();
    results.push(analyzeStore({ storePath, cwd: input.repoRoot }));
    samplesMs.push(roundMs(performance.now() - startedAt));
  }

  const lastResult = results.at(-1) as AnalysisResult;
  const found = toEntries(lastResult);
  const expected = readGroundTruth(
    path.join(input.repoRoot, storePath, 'ground-truth.json'),
  ).antiPatterns;
  const match = matchFindings(found, expected);
  const counts = countMatch(match);
  const signature = JSON.stringify(found);
  return {
    lastResult,
    evaluation: {
      store: input.store,
      storePath,
      expected,
      found,
      match,
      counts,
      precision: precisionOf(counts),
      recall: recallOf(counts),
      timing: summarizeTimings(samplesMs),
      isDeterministic: results.every((result) => JSON.stringify(toEntries(result)) === signature),
      warningCount: lastResult.warnings.length,
    },
  };
}

/**
 * Keeps only the fields of a finding that the matching rule compares.
 *
 * @param result - An analysis result.
 * @returns Its findings as type and micro frontends.
 */
function toEntries(result: AnalysisResult): AntiPatternEntry[] {
  return result.findings.map((finding) => ({
    type: finding.type,
    microfrontends: finding.microfrontends,
  }));
}

/**
 * Rounds a duration to hundredths of a millisecond, which is already finer
 * than the noise of a single run.
 *
 * @param durationMs - A duration in milliseconds.
 * @returns The rounded duration.
 */
function roundMs(durationMs: number): number {
  return Math.round(durationMs * 100) / 100;
}
