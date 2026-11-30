import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { DEFAULT_HUB_THRESHOLD, writeReports } from '@mfe-smells/analyzer';

import { describeEnvironment, type EvaluationEnvironment } from './environment.ts';
import { evaluateStore, type StoreEvaluation } from './evaluate-store.ts';
import { precisionOf, recallOf, sumCounts, type MatchCounts, type Ratio } from './metrics.ts';
import { renderEvaluationMarkdown } from './render-markdown.ts';

/** Stores evaluated by default (contract, section 4). */
export const STORES = ['store-clean', 'store-antipatterns'] as const;

/** Analyses per store; the task asks for 10 to avoid depending on one run. */
export const DEFAULT_RUNS = 10;

/** Everything the evaluation produces, as written to `evaluation.json`. */
export interface EvaluationReport {
  /** When the evaluation ran, in ISO 8601. */
  generatedAt: string;
  /** Machine and software versions. */
  environment: EvaluationEnvironment;
  /** Parameters of the analyzer and of the evaluation. */
  parameters: { hubThreshold: number; runsPerStore: number };
  /** One entry per store. */
  stores: StoreEvaluation[];
  /** Metrics over every store together. */
  total: { counts: MatchCounts; precision: Ratio; recall: Ratio; medianTimeSumMs: number };
}

/** Options of one evaluation. */
export interface EvaluationOptions {
  /** Absolute path of the repository root. */
  repoRoot: string;
  /** Absolute path of the output directory, normally `docs/results`. */
  outDirectory: string;
  /** Analyses per store. */
  runs?: number;
  /** Stores to evaluate, by directory name inside `fixtures/`. */
  stores?: readonly string[];
}

/**
 * Runs the evaluation and writes `evaluation.json`, `evaluation.md` and a
 * copy of each store's `report.json`, `report.md` and `graph.mmd`.
 *
 * @param options - Where the repository is, where to write and how many runs.
 * @returns The evaluation report.
 */
export function runEvaluation(options: EvaluationOptions): EvaluationReport {
  const runs = options.runs ?? DEFAULT_RUNS;
  const stores = (options.stores ?? STORES).map((store) => {
    const outcome = evaluateStore({ repoRoot: options.repoRoot, store, runs });
    writeReports(outcome.lastResult, path.join(options.outDirectory, store));
    return outcome.evaluation;
  });

  const counts = sumCounts(stores.map((store) => store.counts));
  const report: EvaluationReport = {
    generatedAt: new Date().toISOString(),
    environment: describeEnvironment(),
    parameters: { hubThreshold: DEFAULT_HUB_THRESHOLD, runsPerStore: runs },
    stores,
    total: {
      counts,
      precision: precisionOf(counts),
      recall: recallOf(counts),
      medianTimeSumMs:
        Math.round(stores.reduce((sum, store) => sum + store.timing.medianMs, 0) * 100) / 100,
    },
  };

  mkdirSync(options.outDirectory, { recursive: true });
  writeFileSync(
    path.join(options.outDirectory, 'evaluation.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  writeFileSync(path.join(options.outDirectory, 'evaluation.md'), renderEvaluationMarkdown(report));
  return report;
}
