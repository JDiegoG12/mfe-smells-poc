import { cyclicDependencyRule } from './cyclic-dependency.ts';
import { hubLikeDependencyRule } from './hub-like-dependency.ts';
import { noVersioningRule } from './no-versioning.ts';
import type { Rule } from './rule.ts';

export type { Rule, RuleContext } from './rule.ts';

/**
 * Rules applied by default. A new anti-pattern is added by writing its rule in
 * its own file and listing it here; no other rule changes.
 */
export const DEFAULT_RULES: readonly Rule[] = [
  cyclicDependencyRule,
  hubLikeDependencyRule,
  noVersioningRule,
];
