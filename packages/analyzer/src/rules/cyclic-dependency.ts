import { resolvedImportsOf, stronglyConnectedComponents } from '../graph.ts';
import type { Evidence, Finding } from '../model.ts';
import { importEvidence, joinNames, type Rule, type RuleContext } from './rule.ts';

/**
 * Cyclic dependency: two or more micro frontends depend on each other,
 * directly or indirectly. Each strongly connected component of the graph with
 * more than one node is one finding (contract, section 3.4).
 */
export const cyclicDependencyRule: Rule = {
  type: 'cyclic-dependency',
  detect(context: RuleContext): Finding[] {
    return stronglyConnectedComponents(context.graph)
      .filter((component) => component.length > 1)
      .map((component) => ({
        type: 'cyclic-dependency',
        microfrontends: component,
        message:
          `Micro frontends ${joinNames(component)} depend on each other, directly or indirectly, ` +
          'so none of them can be changed or deployed without the others.',
        evidence: cycleEvidence(component, context),
      }));
  },
};

/**
 * Lists the imports that keep a component together: every import from one
 * member to another member.
 *
 * @param component - Members of the component.
 * @param context - The rule context.
 * @returns The evidence, sorted by file and line.
 */
function cycleEvidence(component: string[], context: RuleContext): Evidence[] {
  const members = new Set(component);
  return context.store.microFrontends
    .filter((microFrontend) => members.has(microFrontend.name))
    .flatMap((microFrontend) => resolvedImportsOf(microFrontend, context.storeNames))
    .filter(({ target }) => members.has(target))
    .map(({ remoteImport }) => importEvidence(remoteImport))
    .sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line);
}
