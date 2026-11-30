import { performance } from 'node:perf_hooks';

import { buildDependencyGraph, type DependencyGraph } from './graph.ts';
import {
  DEFAULT_HUB_THRESHOLD,
  type AnalysisParameters,
  type AnalysisWarning,
  type Finding,
  type StoreModel,
} from './model.ts';
import { DEFAULT_RULES, type Rule } from './rules/index.ts';
import { readStore } from './store-reader.ts';
import { collectWarnings } from './warnings.ts';

/** Options of one analysis. */
export interface AnalyzeOptions {
  /** Path of the store, absolute or relative to `cwd`. */
  storePath: string;
  /** Directory relative paths are resolved from. Defaults to the process directory. */
  cwd?: string;
  /** Tunable parameters. Defaults to the contract's values. */
  parameters?: Partial<AnalysisParameters>;
  /** Rules to apply. Defaults to the three rules of the contract. */
  rules?: readonly Rule[];
}

/** Everything one analysis produces, before it is written to disk. */
export interface AnalysisResult {
  /** The extracted model. */
  store: StoreModel;
  /** The dependency graph. */
  graph: DependencyGraph;
  /** Detected anti-patterns, sorted by type and micro frontends. */
  findings: Finding[];
  /** Configuration warnings. */
  warnings: AnalysisWarning[];
  /** Parameters actually used. */
  parameters: AnalysisParameters;
  /** When the analysis started. */
  analyzedAt: Date;
  /** How long it took, in whole milliseconds. */
  durationMs: number;
}

/**
 * Analyses a store: extracts its model, builds the dependency graph, applies
 * the rules and collects the warnings. The store's code is parsed, never
 * imported or executed.
 *
 * @param options - Which store to analyse and how.
 * @returns The analysis result.
 * @throws {AnalysisError} when the store cannot be analysed.
 */
export function analyzeStore(options: AnalyzeOptions): AnalysisResult {
  const analyzedAt = new Date();
  const startedAt = performance.now();
  const parameters: AnalysisParameters = {
    hubThreshold: options.parameters?.hubThreshold ?? DEFAULT_HUB_THRESHOLD,
  };

  const store = readStore(options.storePath, options.cwd ?? process.cwd());
  const graph = buildDependencyGraph(store);
  const storeNames = new Set(graph.nodes);
  const findings = (options.rules ?? DEFAULT_RULES)
    .flatMap((rule) => rule.detect({ store, graph, storeNames, parameters }))
    .sort(compareFindings);
  const warnings = collectWarnings(store);

  return {
    store,
    graph,
    findings,
    warnings,
    parameters,
    analyzedAt,
    durationMs: Math.round(performance.now() - startedAt),
  };
}

/**
 * Orders findings by type and then by their micro frontends, so reports are
 * stable from one run to the next.
 *
 * @param left - A finding.
 * @param right - Another finding.
 * @returns A negative, zero or positive number, as `Array.prototype.sort` expects.
 */
function compareFindings(left: Finding, right: Finding): number {
  return (
    left.type.localeCompare(right.type) ||
    left.microfrontends.join(',').localeCompare(right.microfrontends.join(','))
  );
}
