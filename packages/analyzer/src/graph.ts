import type { DependencyEdge, MicroFrontend, RemoteImport, StoreModel } from './model.ts';

/** The dependency graph of a store (contract, section 3.3). */
export interface DependencyGraph {
  /** Micro frontend names, sorted. */
  nodes: string[];
  /** Edges, sorted by `from` and then `to`. */
  edges: DependencyEdge[];
}

/**
 * Returns the micro frontend a remote alias points to. A declared remote is
 * resolved through the entry name of its URL (`cart@http://...` points to
 * `cart`), so an alias that differs from the remote's name still resolves. An
 * undeclared alias resolves when it is the name of a micro frontend.
 *
 * @param consumer - The micro frontend that uses the alias.
 * @param alias - The remote alias.
 * @param storeNames - Names of every micro frontend of the store.
 * @returns The provider's name, or `undefined` when it is not in the store.
 */
export function resolveRemoteTarget(
  consumer: MicroFrontend,
  alias: string,
  storeNames: ReadonlySet<string>,
): string | undefined {
  const declared = consumer.remotes.find((remote) => remote.name === alias);
  const entryName = declared === undefined ? alias : remoteEntryName(declared.url, alias);
  if (storeNames.has(entryName)) {
    return entryName;
  }
  return storeNames.has(alias) ? alias : undefined;
}

/**
 * Returns the entry name of a remote string, the part before `@`.
 *
 * @param url - Remote string, such as `cart@http://localhost:3002/...`.
 * @param fallback - Value to return when there is no `@`.
 * @returns The entry name.
 */
function remoteEntryName(url: string, fallback: string): string {
  const separator = url.indexOf('@');
  return separator > 0 ? url.slice(0, separator) : fallback;
}

/**
 * Pairs every remote import of a micro frontend with the micro frontend it
 * points to. Imports of micro frontends outside the store are dropped.
 *
 * @param consumer - The importing micro frontend.
 * @param storeNames - Names of every micro frontend of the store.
 * @returns Each resolvable import with its provider's name.
 */
export function resolvedImportsOf(
  consumer: MicroFrontend,
  storeNames: ReadonlySet<string>,
): { target: string; remoteImport: RemoteImport }[] {
  return consumer.remoteImports.flatMap((remoteImport) => {
    const target = resolveRemoteTarget(consumer, remoteImport.remote, storeNames);
    return target === undefined || target === consumer.name ? [] : [{ target, remoteImport }];
  });
}

/**
 * Builds the dependency graph: an edge `A -> B` exists when the code of A
 * imports at least one module of B, and it carries the imported modules.
 *
 * @param store - The store model.
 * @returns The graph.
 */
export function buildDependencyGraph(store: StoreModel): DependencyGraph {
  const nodes = store.microFrontends.map((microFrontend) => microFrontend.name).sort();
  const storeNames = new Set(nodes);
  const modulesByEdge = new Map<string, { from: string; to: string; modules: Set<string> }>();

  for (const consumer of store.microFrontends) {
    for (const { target, remoteImport } of resolvedImportsOf(consumer, storeNames)) {
      const key = `${consumer.name}\u0000${target}`;
      const edge = modulesByEdge.get(key) ?? {
        from: consumer.name,
        to: target,
        modules: new Set<string>(),
      };
      edge.modules.add(remoteImport.module);
      modulesByEdge.set(key, edge);
    }
  }

  const edges = [...modulesByEdge.values()]
    .map((edge) => ({ from: edge.from, to: edge.to, modules: [...edge.modules].sort() }))
    .sort((left, right) => left.from.localeCompare(right.from) || left.to.localeCompare(right.to));
  return { nodes, edges };
}

/** Bookkeeping of Tarjan's algorithm. */
interface TarjanState {
  adjacency: Map<string, string[]>;
  index: Map<string, number>;
  lowLink: Map<string, number>;
  stack: string[];
  onStack: Set<string>;
  components: string[][];
  counter: number;
}

/**
 * Computes the strongly connected components of the graph with Tarjan's
 * algorithm. A component with more than one node is a dependency cycle.
 *
 * @param graph - The dependency graph.
 * @returns Every component, each sorted, ordered by its first member.
 */
export function stronglyConnectedComponents(graph: DependencyGraph): string[][] {
  const adjacency = new Map<string, string[]>(graph.nodes.map((node) => [node, []]));
  for (const edge of graph.edges) {
    adjacency.get(edge.from)?.push(edge.to);
  }
  const state: TarjanState = {
    adjacency,
    index: new Map(),
    lowLink: new Map(),
    stack: [],
    onStack: new Set(),
    components: [],
    counter: 0,
  };
  for (const node of graph.nodes) {
    if (!state.index.has(node)) {
      visit(node, state);
    }
  }
  return state.components
    .map((component) => [...component].sort())
    .sort((left, right) => (left[0] ?? '').localeCompare(right[0] ?? ''));
}

/**
 * Visits one node of Tarjan's depth first search.
 *
 * @param node - The node to visit.
 * @param state - The algorithm's bookkeeping, updated in place.
 */
function visit(node: string, state: TarjanState): void {
  state.index.set(node, state.counter);
  state.lowLink.set(node, state.counter);
  state.counter += 1;
  state.stack.push(node);
  state.onStack.add(node);

  for (const next of state.adjacency.get(node) ?? []) {
    if (!state.index.has(next)) {
      visit(next, state);
      state.lowLink.set(node, Math.min(lowLinkOf(node, state), lowLinkOf(next, state)));
    } else if (state.onStack.has(next)) {
      state.lowLink.set(node, Math.min(lowLinkOf(node, state), state.index.get(next) ?? 0));
    }
  }

  if (lowLinkOf(node, state) === state.index.get(node)) {
    state.components.push(popComponent(node, state));
  }
}

/**
 * Reads the low link of a visited node.
 *
 * @param node - A visited node.
 * @param state - The algorithm's bookkeeping.
 * @returns The node's low link.
 */
function lowLinkOf(node: string, state: TarjanState): number {
  return state.lowLink.get(node) ?? 0;
}

/**
 * Pops the stack down to the root of a component.
 *
 * @param root - The component's root node.
 * @param state - The algorithm's bookkeeping, updated in place.
 * @returns The component's members.
 */
function popComponent(root: string, state: TarjanState): string[] {
  const component: string[] = [];
  let member: string | undefined;
  do {
    member = state.stack.pop();
    if (member !== undefined) {
      state.onStack.delete(member);
      component.push(member);
    }
  } while (member !== undefined && member !== root);
  return component;
}
