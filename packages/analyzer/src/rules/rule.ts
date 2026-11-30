import type { DependencyGraph } from '../graph.ts';
import type { AnalysisParameters, Evidence, Finding, RemoteImport, StoreModel } from '../model.ts';

/** Everything a rule may look at. Rules only read it. */
export interface RuleContext {
  /** The store model. */
  store: StoreModel;
  /** The dependency graph of the store. */
  graph: DependencyGraph;
  /** Names of every micro frontend of the store. */
  storeNames: ReadonlySet<string>;
  /** Tunable parameters of the analysis. */
  parameters: AnalysisParameters;
}

/**
 * A detection rule. Each anti-pattern is one rule in its own file; adding a
 * rule means writing a new file and listing it in the registry, never
 * changing another rule.
 */
export interface Rule {
  /** Anti-pattern type the rule reports, such as `cyclic-dependency`. */
  readonly type: string;
  /**
   * Detects the anti-pattern.
   *
   * @param context - The store, its graph and the analysis parameters.
   * @returns The findings, in a stable order.
   */
  detect(context: RuleContext): Finding[];
}

/**
 * Describes a remote import as evidence.
 *
 * @param remoteImport - The import.
 * @returns The evidence entry.
 */
export function importEvidence(remoteImport: RemoteImport): Evidence {
  const suffix = remoteImport.kind === 'dynamic' ? ' (dynamic import)' : '';
  return {
    file: remoteImport.file,
    line: remoteImport.line,
    detail: `imports ${remoteImport.remote}/${remoteImport.module}${suffix}`,
  };
}

/**
 * Formats a list of names for a message: `a`, `a and b`, `a, b and c`.
 *
 * @param names - The names.
 * @returns The names joined in English.
 */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) {
    return names.join('');
  }
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1) ?? ''}`;
}
