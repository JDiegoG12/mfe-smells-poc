import { stronglyConnectedComponents, type DependencyGraph } from '../graph.ts';
import type { DependencyEdge } from '../model.ts';

/**
 * Tells, for each edge, whether it belongs to a dependency cycle: both ends
 * are in the same strongly connected component of more than one node.
 *
 * @param graph - The dependency graph.
 * @returns A predicate over the graph's edges.
 */
export function cycleEdgePredicate(graph: DependencyGraph): (edge: DependencyEdge) => boolean {
  const componentOf = new Map<string, number>();
  stronglyConnectedComponents(graph)
    .filter((component) => component.length > 1)
    .forEach((component, index) => {
      for (const member of component) {
        componentOf.set(member, index);
      }
    });
  return (edge) => {
    const component = componentOf.get(edge.from);
    return component !== undefined && componentOf.get(edge.to) === component;
  };
}
